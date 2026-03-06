export interface TextileAttribute {
    id: number;
    type: "Static" | "Dynamic" | string;
    group: string;
    category: string;
    name: string;
    value: string | number | boolean;
    sourceSection?: string;
    valueType?: string;
    sourceType?: string;
}

export const textileAttributesData: TextileAttribute[] = [
    // 01 Product Attributes
    { id: 1, type: "Static", group: "01 Product Attributes", category: "Product", name: "Country", value: "" },
    { id: 2, type: "Static", group: "01 Product Attributes", category: "Product", name: "Composition", value: "" },
    { id: 3, type: "Static", group: "01 Product Attributes", category: "Product", name: "Specifications", value: "" },
    { id: 4, type: "Dynamic", group: "01 Product Attributes", category: "Product", name: "Quality", value: "" },
    { id: 5, type: "Static", group: "01 Product Attributes", category: "Product", name: "Characteristics", value: "" },

    // 02 Process Attributes
    { id: 6, type: "Dynamic", group: "02 Process Attributes", category: "Process", name: "Volume", value: "" },
    { id: 7, type: "Dynamic", group: "02 Process Attributes", category: "Process", name: "Weight", value: "" },
    { id: 8, type: "Dynamic", group: "02 Process Attributes", category: "Process", name: "Equipments", value: "" },
    { id: 9, type: "Static", group: "02 Process Attributes", category: "Process", name: "Process Type", value: "" },
    { id: 10, type: "Dynamic", group: "02 Process Attributes", category: "Process", name: "Machine Operator", value: "" },

    // 03 Facility Attributes
    { id: 11, type: "Static", group: "03 Facility Attributes", category: "Facility", name: "Supplier Name", value: "" },
    { id: 12, type: "Static", group: "03 Facility Attributes", category: "Facility", name: "Activity Type (Tanning, Dyeing, etc.)", value: "" },
    { id: 13, type: "Static", group: "03 Facility Attributes", category: "Facility", name: "Location", value: "" },
    { id: 14, type: "Static", group: "03 Facility Attributes", category: "Facility", name: "Subcontractor", value: "" },
    { id: 15, type: "Static", group: "03 Facility Attributes", category: "Facility", name: "Facility ID", value: "" },

    // 04 Transport/Logistics
    { id: 16, type: "Dynamic", group: "04 Transport/Logistics", category: "Logistics", name: "Transport company", value: "" },
    { id: 17, type: "Dynamic", group: "04 Transport/Logistics", category: "Logistics", name: "Conveyance", value: "" },
    { id: 18, type: "Dynamic", group: "04 Transport/Logistics", category: "Logistics", name: "Freight forwarder", value: "" },
    { id: 19, type: "Dynamic", group: "04 Transport/Logistics", category: "Logistics", name: "Logistics unit", value: "" },
    { id: 20, type: "Dynamic", group: "04 Transport/Logistics", category: "Logistics", name: "Dealer", value: "" },

    // 05 Sustainability Performance
    { id: 21, type: "Dynamic", group: "05 Sustainability Performance", category: "Sustainability", name: "GHG emission", value: "" },
    { id: 22, type: "Dynamic", group: "05 Sustainability Performance", category: "Sustainability", name: "Air pollution", value: "" },
    { id: 23, type: "Dynamic", group: "05 Sustainability Performance", category: "Sustainability", name: "Waste production", value: "" },
    { id: 24, type: "Dynamic", group: "05 Sustainability Performance", category: "Sustainability", name: "Water consumption", value: "" },
    { id: 25, type: "Dynamic", group: "05 Sustainability Performance", category: "Sustainability", name: "Hazardous Chemical", value: "" },

    // 06 Certification & Audit
    { id: 26, type: "Static", group: "06 Certification & Audit", category: "Certification", name: "Certificate ID", value: "" },
    { id: 27, type: "Static", group: "06 Certification & Audit", category: "Certification", name: "Type", value: "" },
    { id: 28, type: "Static", group: "06 Certification & Audit", category: "Certification", name: "Issue date", value: "" },
    { id: 29, type: "Static", group: "06 Certification & Audit", category: "Certification", name: "Issuer", value: "" },
    { id: 30, type: "Static", group: "06 Certification & Audit", category: "Certification", name: "Expiry", value: "" },

    // 07 Unique Identifiers
    { id: 31, type: "Dynamic", group: "07 Unique Identifiers", category: "Identifiers", name: "Traceable asset: Raw material, batch", value: "" },
    { id: 32, type: "Dynamic", group: "07 Unique Identifiers", category: "Identifiers", name: "Party", value: "" },
    { id: 33, type: "Dynamic", group: "07 Unique Identifiers", category: "Identifiers", name: "Process", value: "" },
    { id: 34, type: "Dynamic", group: "07 Unique Identifiers", category: "Identifiers", name: "Location", value: "" },
    { id: 35, type: "Dynamic", group: "07 Unique Identifiers", category: "Identifiers", name: "Facility", value: "" },

    // 08 Event Level Time Records
    { id: 36, type: "Dynamic", group: "08 Event Level Time Records", category: "Time Records", name: "Who", value: "" },
    { id: 37, type: "Dynamic", group: "08 Event Level Time Records", category: "Time Records", name: "What", value: "" },
    { id: 38, type: "Dynamic", group: "08 Event Level Time Records", category: "Time Records", name: "Where", value: "" },
    { id: 39, type: "Dynamic", group: "08 Event Level Time Records", category: "Time Records", name: "When", value: "" },
    { id: 40, type: "Dynamic", group: "08 Event Level Time Records", category: "Time Records", name: "Why", value: "" }
];
