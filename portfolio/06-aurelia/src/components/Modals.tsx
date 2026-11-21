import { AnimatePresence } from 'framer-motion';
import { useSite } from '../context/Site';
import { CreditsModal } from './modals/CreditsModal';
import { DestinationModal } from './modals/DestinationModal';
import { InquiryModal } from './modals/InquiryModal';
import { PropertyModal } from './modals/PropertyModal';
import { StoryModal } from './modals/StoryModal';

export function Modals() {
  const { modal } = useSite();
  return (
    <AnimatePresence mode="wait">
      {modal?.kind === 'destination' && <DestinationModal key={`d-${modal.id}`} id={modal.id} />}
      {modal?.kind === 'property' && <PropertyModal key={`p-${modal.id}`} id={modal.id} />}
      {modal?.kind === 'story' && <StoryModal key={`s-${modal.id}`} id={modal.id} />}
      {modal?.kind === 'inquiry' && <InquiryModal key="inquiry" prefill={modal.prefill} />}
      {modal?.kind === 'credits' && <CreditsModal key="credits" />}
    </AnimatePresence>
  );
}
