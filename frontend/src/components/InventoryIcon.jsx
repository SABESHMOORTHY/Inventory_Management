import React from "react";
import { SvgIcon } from "@mui/material";

export default function InventoryIcon(props) {
    return (
        <SvgIcon {...props}>
            <path d="M4 4h16v2H4zm0 4h16v10H4z" fill="currentColor" />
            <path d="M6 8v8h2V8zm10 0v8h2V8z" fill="currentColor" />
        </SvgIcon>
    );
}
