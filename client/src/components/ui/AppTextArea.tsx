import React from 'react';
import { useFormContext, Controller, RegisterOptions } from 'react-hook-form';
import TextField, { TextFieldProps } from '@mui/material/TextField';
import Box from '@mui/material/Box';

export type AppTextAreaProps = Omit<TextFieldProps, 'name'> & {
    name: string;
    rules?: RegisterOptions;
    maxLength?: number;
};

export const AppTextArea: React.FC<AppTextAreaProps> = ({ name, rules, helperText, maxLength, ...rest }) => {
    const context = useFormContext();

    const renderField = (fieldProps: any, error?: any) => {
        const valueLength = fieldProps.value?.length || 0;

        return (
            <TextField
                {...fieldProps}
                {...rest}
                multiline
                minRows={rest.minRows || 3}
                error={!!error}
                helperText={
                    <Box component="span" sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                        <span>{error?.message || helperText}</span>
                        {maxLength && <span>{valueLength} / {maxLength}</span>}
                    </Box>
                }
                inputProps={{
                    maxLength,
                    ...rest.inputProps
                }}
            />
        );
    };

    if (!context?.control) {
        return renderField({ name, value: rest.value || '', onChange: rest.onChange });
    }

    return (
        <Controller
            name={name}
            control={context.control}
            rules={rules}
            render={({ field, fieldState: { error } }) => renderField(field, error)}
        />
    );
};
