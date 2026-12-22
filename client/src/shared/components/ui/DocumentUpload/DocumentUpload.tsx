import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import ImageIcon from '@mui/icons-material/Image';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import {
    Box,
    Typography,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    IconButton,
    LinearProgress,
    Paper
} from '@mui/material';
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';

import type { FileRejection, DropEvent } from 'react-dropzone';

export interface DocumentUploadProps {
    onFilesChange?: (files: UploadableFile[]) => void;
    onUploadComplete?: () => void;
    maxFiles?: number;
}

export interface UploadableFile {
    file: File;
    id: string;
    progress: number;
    status: 'pending' | 'uploading' | 'completed' | 'error';
    errorMessage?: string;
    previewUrl?: string;
}

const MAX_SIZE_BYTES = 100 * 1024 * 1024; // 100MB

const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return <PictureAsPdfIcon color="error" />;
    if (fileType.includes('image')) return <ImageIcon color="primary" />;
    return <InsertDriveFileIcon />;
};

const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export const DocumentUpload: React.FC<DocumentUploadProps> = ({
    onFilesChange,
    onUploadComplete,
    maxFiles = 5
}) => {
    const [files, setFiles] = useState<UploadableFile[]>([]);

    const handleUpdateFiles = (newFiles: UploadableFile[]) => {
        setFiles(newFiles);
        onFilesChange?.(newFiles);
    };

    const onDrop = useCallback((acceptedFiles: File[], fileRejections: FileRejection[], _event: DropEvent) => {
        const newUploadableFiles: UploadableFile[] = acceptedFiles.map(file => ({
            file,
            id: Math.random().toString(36).substring(7),
            progress: 0,
            status: 'pending',
            previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
        }));

        const updatedFiles = [...files, ...newUploadableFiles].slice(0, maxFiles);
        handleUpdateFiles(updatedFiles);
        
        // Start uploads after state update
        newUploadableFiles.forEach(uf => {
            simulateUpload(uf.id, uf.file);
        });
    }, [files, maxFiles]);

    const simulateUpload = async (id: string, file: File) => {
        if (!file) return;

        try {
            setFiles(current => current.map(f => f.id === id ? { ...f, status: 'uploading' } : f));

            // Get auth token from Cognito localStorage
            const keys = Object.keys(localStorage).filter(k => k.includes('idToken'));
            const tokenKey = keys.find(k => k.includes('CognitoIdentityServiceProvider')) || keys[0];
            const token = tokenKey ? localStorage.getItem(tokenKey) : null;
            
            console.log('Debug: Available localStorage keys:', Object.keys(localStorage));
            console.log('Debug: Available token keys:', keys);
            console.log('Debug: Using token key:', tokenKey);
            console.log('Debug: Token exists:', !!token);
            console.log('Debug: Token value (first 50 chars):', token ? token.substring(0, 50) + '...' : 'null');

            if (!token) {
                throw new Error('Not authenticated - No auth token found');
            }

            console.log('Debug: Requesting upload URL for:', file.name);
            
            // Get upload URL
            const headers = {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            };
            
            console.log('Debug: Request headers:', headers);
            console.log('Debug: Full request URL:', `${import.meta.env.VITE_API_BASE_URL}/documents/upload-url`);
            
                const urlResponse = await fetch(`${import.meta.env.VITE_API_BASE_URL}/documents/upload-url`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({ fileName: file.name, fileSize: file.size, contentType: file.type || 'application/octet-stream' })
                });
                
                console.log('Debug: Upload URL response status:', urlResponse.status);
                console.log('Debug: Upload URL response headers:', [...urlResponse.headers.entries()]);
                
                if (!urlResponse.ok) {
                    const errorText = await urlResponse.text();
                    console.error('Debug: Upload URL error response:', errorText);
                    throw new Error(`Upload URL request failed: ${urlResponse.status} - ${errorText}`);
                }
                
                const urlData = await urlResponse.json();
                console.log('Debug: Upload URL response:', urlData);
                
                if (!urlData.data?.upload?.uploadUrl) {
                    throw new Error('Invalid response: missing uploadUrl');
                }
                
                const { uploadUrl } = urlData.data.upload;

                console.log('Debug: Starting S3 upload to:', uploadUrl.substring(0, 100) + '...');
                
                // Upload to S3
                const uploadResponse = await fetch(uploadUrl, {
                    method: 'PUT',
                    body: file,
                    headers: { 'Content-Type': file.type }
                });
                
                console.log('Debug: S3 upload response status:', uploadResponse.status);
                console.log('Debug: S3 upload response headers:', [...uploadResponse.headers.entries()]);
                
                if (!uploadResponse.ok) {
                    const errorText = await uploadResponse.text();
                    console.error('Debug: S3 upload error response:', errorText);
                    throw new Error(`S3 upload failed: ${uploadResponse.status} - ${errorText}`);
                }

                console.log('Debug: Upload completed successfully');
                setFiles(current => current.map(f => f.id === id ? { ...f, progress: 100, status: 'completed' } : f));
                onUploadComplete?.();
            } catch (error) {
                console.error('Upload failed:', error);
                setFiles(current => current.map(f => f.id === id ? { ...f, status: 'error', errorMessage: String(error) } : f));
            }
    }

    const removeFile = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        handleUpdateFiles(files.filter(f => f.id !== id));
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'image/jpeg': ['.jpeg', '.jpg'],
            'image/png': ['.png']
        },
        maxSize: MAX_SIZE_BYTES,
        maxFiles
    });

    return (
        <Box sx={{ width: '100%', mb: 3 }}>
            <Paper
                {...getRootProps()}
                variant="outlined"
                sx={{
                    p: 4,
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: isDragActive ? 'action.hover' : 'background.paper',
                    borderStyle: 'dashed',
                    borderWidth: 2,
                    borderColor: isDragActive ? 'primary.main' : 'divider',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                        borderColor: 'primary.main',
                        backgroundColor: 'action.hover'
                    }
                }}
            >
                <input {...getInputProps()} />
                <CloudUploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                    {isDragActive ? 'Drop files here...' : 'Drag & drop files here'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    or click to select files
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                    Supported formats: PDF, JPEG, PNG (Max size: 100MB)
                </Typography>
            </Paper>

            {files.length > 0 && (
                <List sx={{ mt: 2 }}>
                    {files.map((fileObj) => (
                        <ListItem
                            key={fileObj.id}
                            component={Paper}
                            variant="outlined"
                            sx={{ mb: 1, p: 2, display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
                            secondaryAction={
                                <IconButton edge="end" aria-label="delete" onClick={(e) => { removeFile(fileObj.id, e); }}>
                                    <DeleteIcon />
                                </IconButton>
                            }
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                                <ListItemIcon>
                                    {getFileIcon(fileObj.file.type)}
                                </ListItemIcon>
                                <ListItemText
                                    primary={fileObj.file.name}
                                    secondary={formatBytes(fileObj.file.size)}
                                    sx={{ mr: 4 }}
                                />
                                {fileObj.status === 'completed' && <CheckCircleIcon color="success" sx={{ mr: 2 }} />}
                            </Box>

                            {(fileObj.status === 'uploading' || fileObj.status === 'pending') && (
                                <Box sx={{ width: '100%', mt: 1, pr: 6 }}>
                                    <LinearProgress variant="determinate" value={fileObj.progress} />
                                </Box>
                            )}

                        </ListItem>
                    ))}
                </List>
            )}
        </Box>
    );
};
