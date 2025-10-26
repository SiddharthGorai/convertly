import React, { useState, useCallback } from 'react';
import { Loader, Download } from 'lucide-react';
import api from '../services/api';

const ToolWorkflow = ({ tool, accept, children }) => {
    const [status, setStatus] = useState('ready'); // 'ready', 'processing', 'complete'
    const [files, setFiles] = useState([]); // Array of { file, name, id, size }

    const isProcessing = status === 'processing';
    const isComplete = status === 'complete';

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        const newFiles = selectedFiles.map(file => ({
            file, 
            name: file.name,
            id: crypto.randomUUID(),
            size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        }));
        setFiles(newFiles);
        setStatus('ready');
    };

 const handleProcess = useCallback(async () => {
    if (files.length === 0) return;

    setStatus("processing");

    try {
        const formData = new FormData();

        let endpoint = "/convert"; 
        if (tool.id === "merge") {
            files.forEach(f => formData.append("files", f.file));
            endpoint = "/merge";
        } else if (tool.id === "compress") {
            formData.append("file", files[0].file);
            endpoint = "/compress";
        } else {
            formData.append("File", files[0].file); 
        }

        const response = await api.post(endpoint, formData, {
            headers: { "Content-Type": "multipart/form-data" },
            responseType: "blob",
        });

        const url = window.URL.createObjectURL(
            new Blob([response.data], { type: "application/pdf" })
        );
        const link = document.createElement("a");
        link.href = url;

        let defaultName = files[0].name.replace(/\.\w+$/, ".pdf");
        if (tool.id === "merge") defaultName = "merged.pdf";
        else if (tool.id === "compress") defaultName = files[0].name.replace(/\.\w+$/, "-compressed.pdf");

        link.setAttribute("download", defaultName);
        document.body.appendChild(link);
        link.click();
        link.remove();

        setStatus("complete");
    } catch (err) {
        console.error("Processing error:", err);
        alert("Failed to process file(s). Please try again.");
        setStatus("ready");
    }
}, [files, tool.id]);

    const handleReset = () => {
        setStatus('ready');
        setFiles([]);
    };

    const dropzoneText = accept.includes(',') 
        ? 'Drag & Drop files or click to select' 
        : `Drag & Drop a ${accept.toUpperCase()} file`;

    const fileSelectionContent = (
        <label
            className="flex flex-col items-center justify-center p-10 border-4 border-dashed rounded-xl cursor-pointer transition-colors duration-200 border-indigo-500/50 bg-gray-700/50 hover:bg-gray-700"
            htmlFor={`file-upload-${tool.id}`}
        >
            <tool.icon size={48} className="text-indigo-400 mb-3" />
            <p className="text-lg font-medium text-gray-200">{dropzoneText}</p>
            <p className="text-sm text-gray-400 mt-1">
                Accepted format(s): {accept.toUpperCase().split('.').join(' ')}
            </p>
            <input
                id={`file-upload-${tool.id}`}
                type="file"
                accept={accept}
                onChange={handleFileChange}
                multiple={tool.id === 'merge'} 
                className="hidden"
            />
        </label>
    );

    const fileListContent = (
        <div className="mt-6">
            <h3 className="text-xl font-semibold text-gray-100 mb-4">Files to Process ({files.length})</h3>
            <ul className="space-y-3 p-4 rounded-lg bg-gray-800 border border-gray-700 max-h-48 overflow-y-auto">
                {files.map((fileObj, index) => (
                    <li key={fileObj.id} className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
                        <span className="text-gray-300 truncate font-mono text-sm">{fileObj.name}</span>
                        <span className="text-indigo-300 text-xs font-mono">{fileObj.size}</span>
                        {tool.id === 'merge' && <span className="ml-4 text-xs text-gray-400">#{index + 1}</span>}
                    </li>
                ))}
            </ul>

            {children && <div className="mt-4">{children}</div>}

            <div className="flex justify-end space-x-4 mt-6">
                <button
                    onClick={handleReset}
                    className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-500 transition-colors"
                    disabled={isProcessing}
                >
                    Clear
                </button>
                <button
                    onClick={handleProcess}
                    className={`px-8 py-3 rounded-lg font-bold text-white transition-all duration-300 flex items-center justify-center ${
                        isProcessing
                            ? 'bg-indigo-700 cursor-not-allowed'
                            : files.length === 0
                            ? 'bg-indigo-800/50 cursor-not-allowed'
                            : 'bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/30'
                    }`}
                    disabled={isProcessing || files.length === 0}
                >
                    {isProcessing ? (
                        <><Loader size={20} className="animate-spin mr-2" /> Processing...</>
                    ) : (
                        `Start ${tool.title.split(' ')[0]}`
                    )}
                </button>
            </div>
        </div>
    );

    const completionContent = (
        <div className="text-center p-12 bg-gray-700/50 rounded-xl border-4 border-green-500/50">
            <Download size={48} className="text-green-400 mx-auto mb-4 animate-bounce" />
            <h3 className="text-2xl font-bold text-gray-100 mb-2">Success!</h3>
            <p className="text-gray-300 mb-6">Your file(s) have been processed and are ready for download.</p>

            <div className="flex justify-center space-x-4">
                <button
                    onClick={handleReset}
                    className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-500 transition-colors font-medium"
                >
                    Process Another
                </button>
            </div>
        </div>
    );

    return (
        <div className="p-6 bg-gray-900 min-h-full">
            <div className="max-w-4xl mx-auto">
                {isComplete ? completionContent : files.length === 0 ? fileSelectionContent : fileListContent}
            </div>
        </div>
    );
};

export default ToolWorkflow;
