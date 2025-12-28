'use client';
import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, File, X } from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'framer-motion';

interface UploadDropzoneProps {
    onFileSelect: (file: File) => void;
    selectedFile: File | null;
    onClear: () => void;
}

const UploadDropzone: React.FC<UploadDropzoneProps> = ({ onFileSelect, selectedFile, onClear }) => {
    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            onFileSelect(acceptedFiles[0]);
        }
    }, [onFileSelect]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': [] },
        multiple: false,
    });

    if (selectedFile) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full p-6 border-2 border-dashed border-green-500 rounded-xl bg-green-50 flex flex-col items-center justify-center relative"
            >
                <button
                    onClick={onClear}
                    className="absolute top-2 right-2 p-1 bg-white rounded-full shadow hover:bg-red-50 text-red-500 transition"
                >
                    <X size={20} />
                </button>
                <File size={48} className="text-green-600 mb-2" />
                <p className="text-green-800 font-medium">{selectedFile.name}</p>
                <p className="text-green-600 text-sm">{(selectedFile.size / 1024).toFixed(2)} KB</p>
                <div className="mt-4">
                    <img
                        src={URL.createObjectURL(selectedFile)}
                        alt="Preview"
                        className="h-48 object-contain rounded-lg shadow-sm"
                    />
                </div>
            </motion.div>
        );
    }

    return (
        <div
            {...getRootProps()}
            className={clsx(
                "w-full p-10 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300",
                isDragActive ? "border-blue-500 bg-blue-50" : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"
            )}
        >
            <input {...getInputProps()} />
            <div className="bg-blue-100 p-4 rounded-full mb-4 text-blue-600">
                <UploadCloud size={32} />
            </div>
            <p className="text-lg font-medium text-slate-700 mb-1">
                {isDragActive ? "Drop the retinal image here..." : "Click or drag to upload retinal image"}
            </p>
            <p className="text-slate-500 text-sm">Supports JPG, PNG, JPEG</p>
        </div>
    );
};

export default UploadDropzone;
