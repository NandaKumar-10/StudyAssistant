import { useState } from "react";
import { X } from "lucide-react";
import "./LanguageSelector.css";


const initialLanguages = [
    { name: "English", code: "en" },
    { name: "Spanish", code: "es" },
    { name: "French", code: "fr" },
    { name: "German", code: "de" },
    { name: "Chinese", code: "zh" },
    { name: "Hindi", code: "hi" },
];

const LanguageSelector = ({ selectedLanguages, setSelectedLanguages }) => {

    const [customLanguage, setCustomLanguage] = useState("");

    const toggleLanguage = (language) => {
        if (selectedLanguages.includes(language.name)) {
            setSelectedLanguages(selectedLanguages.filter((l) => l !== language.name));
        } else {
            setSelectedLanguages([...selectedLanguages, language.name]);
        }
    };

    const addCustomLanguage = (e) => {
        e.preventDefault();
        if (customLanguage.trim() && !selectedLanguages.includes(customLanguage.trim())) {
            setSelectedLanguages([...selectedLanguages, customLanguage.trim()]);
            setCustomLanguage("");
        }
    };

    const removeLanguage = (languageName) => {
        setSelectedLanguages(selectedLanguages.filter((l) => l !== languageName));
    };

    return (
        <div className="language-selector-container">
            <h3>Select Languages</h3>

            <div className="language-list">
                {initialLanguages.map((lang) => {
                    const isSelected = selectedLanguages.includes(lang.name);
                    return (
                        <div
                            key={lang.code}
                            onClick={() => toggleLanguage(lang)}
                            className={`in-languages ${isSelected ? 'selected' : ''}`}
                        >
                            {lang.name}
                        </div>
                    );
                })}
            </div>

            <div className="custom-language-input">
                <input
                    type="text"
                    value={customLanguage}
                    onChange={(e) => setCustomLanguage(e.target.value)}
                    placeholder="Other language..."
                />
                <button onClick={addCustomLanguage} type="button">Add</button>
            </div>

            {selectedLanguages.length > 0 && (
                <div className="selected-languages-display">
                    <h4>Selected:</h4>
                    {selectedLanguages.map((lang, index) => (
                        <span key={index} className="selected-lang-tag">
                            {lang}
                            <X
                                size={14}
                                onClick={() => removeLanguage(lang)}
                            />
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}

export default LanguageSelector;
