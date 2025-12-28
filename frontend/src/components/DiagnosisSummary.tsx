import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle } from 'lucide-react';
import clsx from 'clsx';

interface DiagnosisSummaryProps {
    diagnosis: string;
    confidence: number;
}

const DiagnosisSummary: React.FC<DiagnosisSummaryProps> = ({ diagnosis, confidence }) => {
    const isNormal = diagnosis.toLowerCase().includes('normal');
    const colorClass = isNormal ? 'bg-green-500' : 'bg-red-500';
    const textClass = isNormal ? 'text-green-700' : 'text-red-700';
    const bgSoftClass = isNormal ? 'bg-green-50' : 'bg-red-50';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={clsx("rounded-xl shadow-lg border p-6 w-full", bgSoftClass, isNormal ? "border-green-200" : "border-red-200")}
        >
            <div className="flex items-center justify-between mb-4">
                <h3 className={clsx("text-xl font-bold flex items-center gap-2", textClass)}>
                    {isNormal ? <CheckCircle /> : <AlertCircle />}
                    {isNormal ? "Normal Eye Condition" : "Disease Detected"}
                </h3>
                <span className={clsx("px-3 py-1 rounded-full text-white text-sm font-bold shadow-sm", colorClass)}>
                    {confidence.toFixed(2)}% Confidence
                </span>
            </div>

            <div className="text-slate-700">
                <p className="text-lg">
                    Prediction: <span className="font-bold text-slate-900">{diagnosis}</span>
                </p>
                <p className="text-sm mt-2 opacity-80">
                    The AI system has analyzed the retinal image and identified patterns consistent with {diagnosis}.
                </p>
            </div>
        </motion.div>
    );
};

export default DiagnosisSummary;
