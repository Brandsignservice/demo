import * as THREE from 'three';

export interface PaintUniforms {
  uLamps: { value: number };
}

/**
 * Body paint with every piece of surface detail painted procedurally in the
 * fragment shader: the glass canopy, intakes, louvres, shut-lines, LED blades
 * and the full-width tail lamp. Resolution-independent, no textures.
 */
export function createPaintMaterial(color: number) {
  const uniforms: PaintUniforms = { uLamps: { value: 1 } };
  const material = new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.88,
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.035,
    envMapIntensity: 1.25,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLamps = uniforms.uLamps;

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aData;\nvarying vec3 vObj;\nvarying vec4 vData;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;\nvData = aData;');

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        uniform float uLamps;
        varying vec3 vObj;
        varying vec4 vData;
        float aastep(float edge, float v) {
          float w = fwidth(v) * 0.9 + 1e-5;
          return smoothstep(edge - w, edge + w, v);
        }
        float band(float lo, float hi, float v) { return aastep(lo, v) * (1.0 - aastep(hi, v)); }
        float hair(float v, float width) { return 1.0 - aastep(width, abs(v)); }
        `,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        /* glsl */ `#include <metalnessmap_fragment>
        float az = abs(vObj.z);
        float hc = vData.x;
        float fs = vData.y;                 // flank coordinate, -1 on the upper surface
        float onFlank = step(-0.5, fs);
        float lat = vData.z;                // 0 centre → 1 edge on the upper surface

        // ---- glass canopy ------------------------------------------------
        float mGlass = aastep(0.052, hc) * aastep(-0.5 - 0.46 * az, vObj.x);

        // ---- engine-cover louvres ---------------------------------------
        float lvLimit = mix(0.1, 0.33, smoothstep(-1.72, -0.82, vObj.x));
        float mLouvre = aastep(0.012, hc) * band(-1.7, -0.84, vObj.x) * band(0.045, lvLimit, az)
                      * aastep(0.42, abs(fract(vObj.x * 11.5) - 0.5) * 2.0);

        // ---- intakes ----------------------------------------------------
        float mSideIntake = onFlank * band(0.13, 0.84, fs) * band(-1.07, -0.85, vObj.x);
        float mNose = onFlank * band(0.4, 0.9, fs) * aastep(1.82, vObj.x) * (1.0 - band(0.36, 0.395, az));
        float mTail = onFlank * band(0.2, 0.8, fs) * (1.0 - aastep(-2.03, vObj.x)) * (1.0 - aastep(0.8, az));
        // honeycomb for the open tail
        vec2 hx = vec2(vObj.z * 34.0, vObj.y * 34.0 * 1.1547);
        hx.x += step(1.0, mod(hx.y, 2.0)) * 0.5;
        float cell = length(fract(hx) - 0.5);
        float tailMesh = mTail * smoothstep(0.34, 0.42, cell);

        // ---- lamps ------------------------------------------------------
        float front = aastep(1.5, vObj.x) * aastep(0.36, az);
        float drl = front * band(0.586, 0.6, vObj.y) * (1.0 - onFlank * aastep(0.2, fs));
        float eye = front * band(0.515, 0.586, vObj.y) * (1.0 - onFlank * aastep(0.16, fs));
        float tailBar = onFlank * band(0.648, 0.668, vObj.y) * (1.0 - aastep(-1.5, vObj.x));

        // ---- shut-lines -------------------------------------------------
        float body = 1.0 - max(mGlass, max(mSideIntake, max(mNose, mTail)));
        float doorF = hair(vObj.x - 0.84, 0.0032) * max(onFlank * (1.0 - aastep(0.9, fs)), (1.0 - onFlank) * aastep(0.6, lat));
        float doorR = hair(vObj.x - (-0.44 - 0.34 * max(fs, 0.0)), 0.0032) * onFlank * (1.0 - aastep(0.9, fs));
        float sill = onFlank * hair(fs - 0.9, 0.006) * band(-0.75, 0.84, vObj.x);
        float bonnet = (1.0 - onFlank) * (hair(lat - 0.6, 0.006) * band(1.12, 1.96, vObj.x) + hair(vObj.x - 1.96, 0.0032) * (1.0 - aastep(0.6, lat)));
        float mLine = clamp(doorF + doorR + sill + bonnet, 0.0, 1.0) * body;

        float mVoid = clamp(max(max(mSideIntake, mNose), max(mTail, max(mLouvre, eye))), 0.0, 1.0);
        float mDark = clamp(max(mVoid, mLine), 0.0, 1.0);

        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012, 0.014, 0.018), mGlass);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.006), mDark);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03), tailMesh * 0.6);
        roughnessFactor = mix(roughnessFactor, 0.045, mGlass);
        roughnessFactor = mix(roughnessFactor, 0.62, mDark);
        roughnessFactor = mix(roughnessFactor, 0.12, eye);
        metalnessFactor = mix(metalnessFactor, 0.0, max(mGlass, mDark));

        vec3 lampGlow = (vec3(1.0, 0.97, 0.93) * 4.5 * drl + vec3(1.0, 0.01, 0.003) * 2.6 * tailBar) * uLamps;
        `,
      )
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += lampGlow;')
      .replace(
        '#include <lights_physical_fragment>',
        '#include <lights_physical_fragment>\nmaterial.clearcoat *= 1.0 - clamp(mDark - eye, 0.0, 1.0) * 0.92;',
      );
  };
  // one compiled program for every paint colour
  material.customProgramCacheKey = () => 'velox-paint-v1';
  return { material, uniforms };
}
