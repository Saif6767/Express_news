// FeedbackButton.jsx
// If you don't have react-icons installed: npm install react-icons
import { FaWhatsapp } from 'react-icons/fa';

const FeedbackButton = () => {
  const phone = '919649909262';
  const text = encodeURIComponent('नमस्ते, मुझे आपकी वेबसाइट के बारे में फीडबैक देना है।');
  const waLink = `https://wa.me/${phone}?text=${text}`;

  return (
    <a href={waLink} target="_blank" rel="noopener noreferrer" aria-label="Send feedback via WhatsApp">
      <button
        className="fixed right-0 top-1/2 
                   -translate-y-1/2 
                   bg-[#FF0009] text-white 
                   px-4 py-2 rounded-l-md 
                   shadow-lg hover:bg-[#e94a4c]
                   transform -rotate-90 origin-bottom-right 
                   z-50"
      >
        <FaWhatsapp className="inline-block" /> फीडबैक दें
      </button>
    </a>
  );
};

export default FeedbackButton;
