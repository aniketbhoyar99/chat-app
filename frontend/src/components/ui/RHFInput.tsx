import { Field } from "@chakra-ui/react";
import { Input } from "@chakra-ui/react";
import { useController } from "react-hook-form";
import type { Control } from "react-hook-form";

interface RHFInputProps {
    name: string;
    label?: string;
    placeholder?: string;
    type?: string;
    control: Control<any>;
}

export const RHFInput = ({
    name,
    label,
    placeholder,
    type = "text",
    control,
}: RHFInputProps) => {
    const {
        field,
        fieldState: { error },
    } = useController({ name, control });

    return (
        <Field.Root invalid={!!error} mb={4}>
            {label && <Field.Label>{label}</Field.Label>}

            <Input {...field} placeholder={placeholder} type={type} />

            {error && <Field.ErrorText>{error.message}</Field.ErrorText>}
        </Field.Root>
    );
};
