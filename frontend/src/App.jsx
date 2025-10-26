
import React, { useState, useCallback, useMemo } from 'react';
import { FileText, Table, Presentation, Minimize2, GitMerge, Home, Download } from 'lucide-react';
import ToolCard from './components/ToolCard.jsx';
import ToolWorkflow from './components/ToolWorkflow.jsx';

const TOOL_OPTIONS = [
    { id: 'docx', title: 'DOCX to PDF', icon: FileText, color: 'bg-blue-500', description: 'Convert Microsoft Word documents (.docx) to PDF format.' },
    { id: 'xlsx', title: 'XLSX to PDF', icon: Table, color: 'bg-green-500', description: 'Turn Excel spreadsheets (.xlsx) into fixed-layout PDFs.' },
    { id: 'ppt', title: 'PPT to PDF', icon: Presentation, color: 'bg-orange-500', description: 'Convert PowerPoint presentations (.pptx) to PDF slides.' },
    { id: 'compress', title: 'Compress PDF', icon: Minimize2, color: 'bg-purple-500', description: 'Reduce the file size of your PDF documents quickly.' },
    { id: 'merge', title: 'Merge PDF', icon: GitMerge, color: 'bg-red-500', description: 'Combine multiple PDF files into a single document.' },
];

const DocxToPdfView = (props) => <ToolWorkflow {...props} accept=".docx" />;
const XlsxToPdfView = (props) => <ToolWorkflow {...props} accept=".xlsx" />;
const PptToPdfView = (props) => <ToolWorkflow {...props} accept=".pptx" />;
const CompressPdfView = (props) => <ToolWorkflow {...props} accept=".pdf" />;

const MergePdfView = (props) => (
    <ToolWorkflow {...props} accept=".pdf">
        <p className="text-sm text-gray-400 mt-2 p-2 bg-gray-800 rounded-lg">
            *Drag and drop these PDFs to change the merge order.
        </p>
    </ToolWorkflow>
);


const App = () => {
    const [currentView, setCurrentView] = useState('home');

    const activeTool = useMemo(() => {
        return TOOL_OPTIONS.find(t => t.id === currentView);
    }, [currentView]);

    const renderView = useCallback(() => {
        if (currentView === 'home') {
            return (
                <div className="p-8 md:p-12 bg-gray-900 min-h-screen">
                    <h1 className="text-4xl font-extrabold text-gray-100 mb-2 text-center">
                        <span className="text-indigo-400">Convertly</span> Document Utilities
                    </h1>
                    <p className="text-xl text-gray-400 mb-10 text-center max-w-2xl mx-auto">
                        Your all-in-one suite for file conversion, compression, and merging.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
                        {TOOL_OPTIONS.map(tool => (
                            <ToolCard key={tool.id} tool={tool} onSelect={setCurrentView} />
                        ))}
                    </div>
                </div>
            );
        }

        switch (currentView) {
            case 'docx':
                return <DocxToPdfView tool={activeTool} />;
            case 'xlsx':
                return <XlsxToPdfView tool={activeTool} />;
            case 'ppt':
                return <PptToPdfView tool={activeTool} />;
            case 'compress':
                return <CompressPdfView tool={activeTool} />;
            case 'merge':
                return <MergePdfView tool={activeTool} />;
            default:
                return null;
        }
    }, [currentView, activeTool]);

    return (
        <div className="bg-gray-900 min-h-screen font-sans">
            <style jsx global>{`
                body {
                    font-family: 'Inter', sans-serif;
                    margin: 0;
                    padding: 0;
                    background-color: #111827; 
                }
            `}</style>
            
            <header className="bg-gray-800 shadow-xl border-b border-gray-700 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <h1 className="text-2xl font-bold text-gray-100 flex items-center">
                            {currentView === 'home' ? (
                                <>
                                    <FileText className="text-indigo-400 mr-2" />
                                    Convertly
                                </>
                            ) : (
                                <>
                                    <button
                                        onClick={() => setCurrentView('home')}
                                        className="text-gray-400 hover:text-white transition-colors p-2 rounded-full hover:bg-gray-700 mr-2"
                                        title="Go Home"
                                    >
                                        <Home size={20} />
                                    </button>
                                    <span className={`text-xl font-semibold ${activeTool.color.replace('bg', 'text')}`}>
                                        {activeTool.title}
                                    </span>
                                </>
                            )}
                        </h1>
                        <nav className="hidden md:flex space-x-4">
                            {TOOL_OPTIONS.map(tool => (
                                <button
                                    key={tool.id}
                                    onClick={() => setCurrentView(tool.id)}
                                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center ${
                                        currentView === tool.id
                                            ? `${tool.color} text-white`
                                            : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                    }`}
                                >
                                    <tool.icon size={18} className="mr-1" />
                                    {tool.title}
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>
            </header>

           
            <main>
                {renderView()}
            </main>

            <footer className="bg-gray-800 text-center p-4 text-gray-500 text-sm border-t border-gray-700">
                © {new Date().getFullYear()} Convertly - Document Utility App
            </footer>
        </div>
    );
};

export default App;
