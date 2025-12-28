'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import UploadDropzone from '@/components/UploadDropzone';
import PatientInfoCard from '@/components/PatientInfoCard';
import DiagnosisSummary from '@/components/DiagnosisSummary';
import ProbabilitiesChart from '@/components/ProbabilitiesChart';
import { QualityRadarChart, ConfidenceDonut } from '@/components/StatsCharts';
import axios from 'axios';
import { Download, FileDigit } from 'lucide-react';

const Dashboard = () => {
    const [file, setFile] = useState<File | null>(null);
    const [patientName, setPatientName] = useState('');
    const [patientId, setPatientId] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);

    const handleUpload = async () => {
        if (!file || !patientName) {
            alert("Please provide patient name and image.");
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);

            // Upload to Backend (which calls ML service)
            const response = await axios.post('http://localhost:3000/diagnosis/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setResult(response.data);
        } catch (error: any) {
            console.error(error);
            const msg = error.response?.data?.message || error.message || "Unknown Error";
            alert(`Analysis failed: ${msg}`);
        } finally {
            setLoading(false);
        }
    };

    const downloadReport = async () => {
        if (!result || !file) return;
        try {
            const formData = new FormData();
            formData.append('file', file);

            const reportData = {
                patientName,
                patientId,
                diagnosis: result.predicted_class,
                confidence: result.confidence,
                imageQuality: result.quality_metrics,
                probabilities: result.probabilities,
                date: new Date().toLocaleDateString()
            };

            formData.append('data', JSON.stringify(reportData));

            const response = await axios.post('http://localhost:3000/diagnosis/report', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                responseType: 'blob',
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${patientName}_Report.pdf`);
            document.body.appendChild(link);
            link.click();
        } catch (e: any) {
            console.error(e);
            const msg = e.response?.data?.message || e.message || "Unknown Error";
            alert(`Failed to download PDF: ${msg}`);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            <div className="max-w-7xl mx-auto">
                <header className="mb-10 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">OphthalmoAI Dashboard</h1>
                        <p className="text-slate-500">Advanced Retinal Disease Detection System</p>
                    </div>
                    {result && (
                        <button
                            onClick={() => { setFile(null); setResult(null); }}
                            className="text-sm font-medium text-slate-600 hover:text-blue-600 transition"
                        >
                            Start New Analysis
                        </button>
                    )}
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Input */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                            <h2 className="text-lg font-semibold mb-4 text-slate-800">Patient Details</h2>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        value={patientName}
                                        onChange={(e) => setPatientName(e.target.value)}
                                        className="w-full p-2 border-2 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900 font-medium placeholder:text-slate-400"
                                        placeholder="e.g. John Doe"
                                        disabled={!!result}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1">Patient ID (Optional)</label>
                                    <input
                                        type="text"
                                        value={patientId}
                                        onChange={(e) => setPatientId(e.target.value)}
                                        className="w-full p-2 border-2 border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-slate-900 font-medium placeholder:text-slate-400"
                                        placeholder="e.g. P-12345"
                                        disabled={!!result}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h2 className="text-lg font-semibold mb-4">Retinal Image</h2>
                    <UploadDropzone
                        onFileSelect={setFile}
                        selectedFile={file}
                        onClear={() => setFile(null)}
                    />

                    {!result && (
                        <button
                            onClick={handleUpload}
                            disabled={!file || !patientName || loading}
                            className="w-full mt-6 py-3 bg-blue-600 text-white rounded-lg font-semibold shadow-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition transform active:scale-95 flex justify-center items-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                    Processing...
                                </>
                            ) : (
                                "Analyze Image"
                            )}
                        </button>
                    )}
                </div>
            </div>

            {/* Right Column: Results */}
            <div className="lg:col-span-2">
                <AnimatePresence>
                    {result && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="space-y-6"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <DiagnosisSummary diagnosis={result.predicted_class} confidence={result.confidence} />
                                <PatientInfoCard
                                    name={patientName}
                                    id={patientId || "N/A"}
                                    date={new Date().toLocaleDateString()}
                                />
                            </div>

                            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                                <ProbabilitiesChart probabilities={result.probabilities} />
                            </div>

                            {/* Charts Row */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col items-center">
                                    <h3 className="font-semibold mb-2">Quality Analysis</h3>
                                    <div className="w-full h-64">
                                        <QualityRadarChart metrics={result.quality_metrics} />
                                    </div>
                                </div>
                                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col items-center justify-center">
                                    <h3 className="font-semibold mb-4">Model Confidence</h3>
                                    <ConfidenceDonut confidence={result.confidence} />
                                    <p className="text-sm text-slate-400 mt-4 text-center">Prediction certainty based on visual features.</p>
                                </div>
                            </div>

                            {/* Quality Metrics & Actions */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                                    <h3 className="font-semibold mb-4">Image Quality Metrics</h3>
                                    <ul className="space-y-2 text-sm text-slate-600">
                                        <li className="flex justify-between">
                                            <span>Blur Score:</span>
                                            <span className="font-mono">{result.quality_metrics.blur_score.toFixed(1)}</span>
                                        </li>
                                        <li className="flex justify-between">
                                            <span>Brightness:</span>
                                            <span className="font-mono">{result.quality_metrics.brightness.toFixed(1)}</span>
                                        </li>
                                        <li className="flex justify-between">
                                            <span>Contrast:</span>
                                            <span className="font-mono">{result.quality_metrics.contrast.toFixed(1)}</span>
                                        </li>
                                        <li className="mt-2 pt-2 border-t text-xs text-slate-400">
                                            Status: {result.quality_ok ? <span className="text-green-500 font-bold">PASS</span> : <span className="text-red-500 font-bold">WARNING</span>}
                                            {result.warnings.length > 0 && <span className="block text-red-500">{result.warnings.join(', ')}</span>}
                                        </li>
                                    </ul>
                                </div>

                                <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 flex flex-col justify-center items-center text-center">
                                    <h3 className="font-bold text-blue-900 mb-2">Clinical Report</h3>
                                    <p className="text-sm text-blue-700 mb-4">Download comprehensive PDF report including diagnosis, graphs, and patient details.</p>
                                    <button
                                        onClick={downloadReport}
                                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 transition shadow-md"
                                    >
                                        <Download size={18} />
                                        Download PDF Report
                                    </button>
                                </div>
                            </div>

                        </motion.div>
                    )}
                </AnimatePresence>

                {!result && !loading && (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 p-12 border-2 border-dashed border-slate-200 rounded-xl">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                            <FileDigit size={32} />
                        </div>
                        <p>Results will appear here after analysis</p>
                    </div>
                )}

                {loading && (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 p-12">
                        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                        <p className="animate-pulse">Running Deep Learning Model...</p>
                        <p className="text-xs text-slate-400 mt-2">Checking for 8 types of retinal diseases</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
