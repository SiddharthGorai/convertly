import React from 'react';

const ToolCard = ({ tool, onSelect }) => (
    <div
        className={`p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer border border-gray-700 ${tool.color}/30 bg-gray-800`}
        onClick={() => onSelect(tool.id)}
    >
        <div className={`p-3 rounded-full inline-block mb-4 ${tool.color} text-white`}>
            <tool.icon size={32} />
        </div>
        <h2 className="text-xl font-semibold text-gray-100 mb-2">{tool.title}</h2>
        <p className="text-gray-400 text-sm">{tool.description}</p>
    </div>
);

export default ToolCard;
