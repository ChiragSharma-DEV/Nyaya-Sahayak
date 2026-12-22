import React, { useCallback } from 'react';
import { useFormContext, Controller, RegisterOptions } from 'react-hook-form';
import { useDropzone, DropzoneOptions } from 'react-dropzone';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import FormHelperText from '@mui/material/FormHelperText';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

export interface AppFileInputProps {
    name: string;
    label?: string;
    rules?: RegisterOptions;
    dropzoneOptions?: DropzoneOptions;
}

export const AppFileInput: React.FC<AppFileInputProps> = ({ name, label, rules, dropzoneOptions }) => {
    const context = useFormContext();

    const DropzoneField = ({ field, error }: any) => {
        const onDrop = useCallback((acceptedFiles: File[]) => {
            // Set value as file array or single file
            field.onChange(dropzoneOptions?.multiple ? acceptedFiles : acceptedFiles[0]);
        }, [field, dropzoneOptions]);

        const { getRootProps, getInputProps, isDragActive } = useDropzone({
            onDrop,
            ...dropzoneOptions,
        });

        const fileValue = field.value;
        const fileLabel = Array.isArray(fileValue)
            ? fileValue.map(f => f.name).join(', ')
            : fileValue?.name;

        return (
            <Box sx={{ mb: 2 }}>
                {label && <Typography variant="subtitle2" gutterBottom>{label}</Typography>}
                <Box
                    {...getRootProps()}
                    sx={{
                        border: '2px dashed',
                        borderColor: error ? 'error.main' : isDragActive ? 'primary.main' : 'divider',
                        borderRadius: 1,
                        p: 3,
                        textAlign: 'center',
                        cursor: 'pointer',
                        bgcolor: isDragActive ? 'primary.50' : 'background.paper',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            borderColor: error ? 'error.main' : 'primary.main',
                            bgcolor: 'action.hover',
                        }
                    }}
                >
                    <input {...getInputProps()} />
                    <CloudUploadIcon color={error ? "error" : "primary"} sx={{ fontSize: 40, mb: 1, opacity: 0.8 }} />
                    <Typography variant="body1" color={error ? "error.main" : "text.secondary"}>
                        {isDragActive
                            ? "Drop the files here..."
                            : fileLabel || "Drag 'n' drop files here, or click to select"}
                    </Typography>
                </Box>
                {error && <FormHelperText error>{error.message}</FormHelperText>}
            </Box>
        );
    };

    if (!context?.control) {
        // Basic uncontrolled stub since RHF is almost required for files
        return <Typography color="error">AppFileInput requires useFormContext</Typography>;
    }

    return (
        <Controller
            name={name}
            control={context.control}
            rules={rules}
            render={({ field, fieldState: { error } }) => <DropzoneField field={field} error={error} />}
        />
    );
};
