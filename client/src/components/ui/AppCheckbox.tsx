import React from 'react';
import { useFormContext, Controller, RegisterOptions } from 'react-hook-form';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox, { CheckboxProps } from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';

export type AppCheckboxProps = CheckboxProps & {
    name: string;
    label: React.ReactNode;
    rules?: RegisterOptions;
};

export const AppCheckbox: React.FC<AppCheckboxProps> = ({ name, label, rules, ...rest }) => {
    const context = useFormContext();

    const renderField = (fieldProps: any, error?: any) => (
        <FormControl error={!!error} component="fieldset" variant="standard">
            <FormControlLabel
                control={<Checkbox {...fieldProps} checked={!!fieldProps.value} {...rest} />}
                label={label}
            />
            {error && <FormHelperText>{error?.message}</FormHelperText>}
        </FormControl>
    );

    if (!context?.control) return renderField({ name, value: rest.checked, onChange: rest.onChange });

    return (
        <Controller
            name={name}
            control={context.control}
            rules={rules}
            render={({ field: { value, ...fieldRest }, fieldState: { error } }) =>
                renderField({ ...fieldRest, value }, error)}
        />
    );
};
