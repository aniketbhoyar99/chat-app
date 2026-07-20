// components/ui/RHFUpload.tsx
import { useController } from "react-hook-form";
import type { Control } from "react-hook-form";
import { useDropzone } from "react-dropzone";
import { Box, Text } from "@chakra-ui/react";

interface RHFUploadProps {
    name: string;
    control: Control<any>;
    label?: string;
}

export const RHFUpload = ({ name, control, label }: RHFUploadProps) => {
    const {
        field: { onChange, value },
        fieldState: { error },
    } = useController({
        name,
        control,
    });

    const onDrop = (acceptedFiles: File[]) => {
        onChange(acceptedFiles[0]);
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        multiple: false,
    });

    return (
        <Box mb={4}>
            {label && <Text mb={2}>{label}</Text>}

            <Box
                {...getRootProps()}
                border="2px dashed"
                borderColor={error ? "red.500" : "gray.300"}
                p={6}
                rounded="md"
                textAlign="center"
                cursor="pointer"
            >
                <input {...getInputProps()} />

                {isDragActive ? (
                    <Text>Drop the file here...</Text>
                ) : value ? (
                    <Text>Selected: {value.name}</Text>
                ) : (
                    <Text>Drag & drop or click to upload</Text>
                )}
            </Box>

            {error && (
                <Text mt={1} color="red.500" fontSize="sm">
                    {error.message}
                </Text>
            )}
        </Box>
    );
};
