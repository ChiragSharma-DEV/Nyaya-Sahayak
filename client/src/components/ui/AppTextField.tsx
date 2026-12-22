import React from 'react';
import { useFormContext, Controller, RegisterOptions } from 'react-hook-form';
import TextField, { TextFieldProps } from '@mui/material/TextField';

export type AppTextFieldProps = Omit<TextFieldProps, 'name'> & {
    name: string;
    rules?: RegisterOptions;
};

export const AppTextField: React.FC<AppTextFieldProps> = ({ name, rules, helperText, ...rest }) => {
    const context = useFormContext();

    const renderField = (fieldProps: any, error?: any) => (
        <TextField
            {...fieldProps}
            {...rest}
            error={!!error}
            helperText={error?.message || helperText}
        />
    );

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
