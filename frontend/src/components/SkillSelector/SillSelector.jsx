import { useState } from "react";
import { X } from "lucide-react";
import "./SkillSelector.css";

const skillsData = [
    { name: "Node.js", icon: "🟢" },
    { name: "React.js", icon: "⚛️" },
    { name: "Full Stack", icon: "💻" },
    { name: "Java", icon: "☕" },
    { name: "Java EE", icon: "📦" },
    { name: "Mobile Dev", icon: "📱" },
    { name: "Cloud", icon: "☁️" },
];

const SkillSelector = ({ selectedSkills, setSelectedSkills }) => {

    const toggleSkill = (skill) => {
        if (selectedSkills.includes(skill)) {
            setSelectedSkills(selectedSkills.filter((s) => s !== skill));
        } else {
            setSelectedSkills([...selectedSkills, skill]);
        }
    };

    return (
        <div className="skill-selector-container">
            <h2>Select your skills </h2>
            <div className="skills-list">
                {skillsData.map(skill => {
                    const isSelected = selectedSkills.includes(skill.name);
                    return (
                        <div
                            className={`in-skills ${isSelected ? 'selected' : ''}`}
                            key={skill.name}
                            onClick={() => toggleSkill(skill.name)}
                        >
                            {skill.icon}
                            {skill.name}
                            {isSelected && <X size={16} />}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default SkillSelector;