import {
    Popover,
    Button,
    Box,
    Flex,
    Text,
} from "@chakra-ui/react";
import type { ReactNode } from "react";

export type MenuBarItem = {
    id: string;
    label: string;
    onClick: () => void;
    icon?: ReactNode;
    disabled?: boolean;
    danger?: boolean;
};

export type MenuBarProps = {
    trigger: ReactNode;
    items: MenuBarItem[];
    placement?: "top" | "bottom" | "left" | "right";
    width?: string | number;
    closeOnSelect?: boolean;
};

const MenuBar: React.FC<MenuBarProps> = ({
    trigger,
    items,
    placement = "bottom",
    width = "200px",
    closeOnSelect = true,
}) => {
    return (
        <Popover.Root positioning={{ placement }}>
            <Popover.Trigger asChild>
                <Box cursor="pointer">{trigger}</Box>
            </Popover.Trigger>

            <Popover.Positioner>
                <Popover.Content w={width} bg="white" shadow="md" borderRadius="md" border="1px solid" borderColor="gray.200" zIndex="popover">
                    <Popover.Arrow bg="white" />
                    <Popover.Body p={1}>
                        {items.map((item) => (
                            <Button
                                key={item.id}
                                w="100%"
                                justifyContent="flex-start"
                                variant="ghost"
                                disabled={item.disabled}
                                colorScheme={item.danger ? "red" : "gray"}
                                size="sm"
                                rounded="sm"
                                _hover={{ bg: "gray.100" }}
                                onClick={() => {
                                    if (!item.disabled) {
                                        item.onClick();
                                        if (closeOnSelect) {
                                            document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
                                        }
                                    }
                                }}
                            >
                                <Flex align="center" gap={2}>
                                    {item.icon && <Box>{item.icon}</Box>}
                                    <Text>{item.label}</Text>
                                </Flex>
                            </Button>
                        ))}
                    </Popover.Body>
                </Popover.Content>
            </Popover.Positioner>
        </Popover.Root>
    );
};

export default MenuBar;
