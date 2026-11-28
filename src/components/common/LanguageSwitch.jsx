import { Globe } from "lucide-react";
import { getLang, setLang } from "../../i18n";

// "ខ្មែរ | EN" switch. data-no-translate keeps both names as they are.
const LanguageSwitch = ({ className = "" }) => {
  const lang = getLang();
  const btn = (code, label) => (
    <button
      type="button"
      onClick={() => lang !== code && setLang(code)}
      aria-pressed={lang === code}
      className={`px-1.5 transition-colors ${lang === code ? "text-orange-600" : "text-gray-400 hover:text-gray-700"}`}
    >
      {label}
    </button>
  );

  return (
    <div data-no-translate className={`flex items-center text-[11px] font-bold ${className}`}>
      <Globe size={14} className="mr-1 text-gray-400" />
      {btn("km", "ខ្មែរ")}
      <span className="text-gray-300">|</span>
      {btn("en", "EN")}
    </div>
  );
};

export default LanguageSwitch;
