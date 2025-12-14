"use client";
import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font } from '@react-pdf/renderer';

const styles = StyleSheet.create({
    page: {
        padding: 40,
        fontSize: 10,
        color: '#111827'
    },
    header: {
        marginBottom: 20,
        borderBottom: '1px solid #E5E7EB',
        paddingBottom: 20,
    },
    title: {
        fontSize: 24,
        marginBottom: 8,
        fontWeight: 'bold'
    },
    section: {
        marginBottom: 10,
    },
    label: {
        marginBottom: 4,
        fontSize: 10,
        color: '#000000ff',
        fontWeight: 'medium'
    },
    fieldContainer: {
        marginBottom: 12,
    },
    // Input Styles
    inputBox: {
        border: '1px solid #D1D5DB',
        borderRadius: 4,
        height: 24,
        backgroundColor: '#F9FAFB'
    },
    inputUnderline: {
        borderBottom: '1px solid #9CA3AF',
        height: 20,
        marginTop: 2,
    },
    checkbox: {
        width: 12,
        height: 12,
        border: '1px solid #6B7280',
        borderRadius: 2,
        marginRight: 8
    },
    checkboxRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    paragraph: {
        fontSize: 10,
        lineHeight: 1.5,
        color: '#000000ff',
        marginBottom: 12,
    },
    row: {
        flexDirection: 'row',
        width: '100%',
        gap: 16
    },
    col: {
        flex: 1,
    },
    table: {
        width: '100%',
        border: '1px solid #E5E7EB',
        borderRadius: 4,
        marginTop: 4,
        marginBottom: 12
    },
    tableRow: {
        flexDirection: 'row',
        borderBottom: '1px solid #E5E7EB',
        minHeight: 24,
        alignItems: 'center'
    },
    tableHeader: {
        backgroundColor: '#F3F4F6',
    },
    tableCell: {
        flex: 1, // equal width
        padding: 6,
        fontSize: 9,
        borderRight: '1px solid #E5E7EB'
    },
    lastCell: {
        borderRight: 'none'
    }
});

// Types from page.tsx (duplicated briefly for standalone file validity)
type ElementType =
    | 'text' | 'number' | 'email' | 'textarea' | 'checkbox' | 'date'
    | 'paragraph' | 'separator' | 'table'
    | 'layout-1' | 'layout-2' | 'layout-3' | 'layout-4';

interface FormElement {
    id: string;
    type: ElementType;
    label?: string;
    placeholder?: string;
    required?: boolean;
    children?: FormElement[];
    inputStyle?: 'box' | 'underline';
    tableColumns?: { id: string; header: string }[];
    tableRows?: string[][];
    styles?: {
        color?: string;
        fontSize?: number;
        fontStyle?: 'normal' | 'italic' | 'bold';
        marginTop?: number;
        marginBottom?: number;
        textAlign?: 'left' | 'center' | 'right';
        verticalAlign?: 'top' | 'middle' | 'bottom';
    };
}

interface FormPDFProps {
    title: string;
    elements: FormElement[];
}

// Recursive renderer
const RenderElement = ({ element, inputStyle }: { element: FormElement, inputStyle?: 'box' | 'underline' }) => {
    const activeStyle = element.inputStyle || inputStyle || 'box';

    if (element.type === 'separator') {
        return <View style={{ height: 1, backgroundColor: '#E5E7EB', marginVertical: 12 }} />;
    }

    if (element.type === 'paragraph') {
        return <Text style={styles.paragraph}>{element.placeholder || 'Text content'}</Text>;
    }

    if (element.type === 'checkbox') {
        return (
            <View style={styles.checkboxRow}>
                <View style={styles.checkbox} />
                <Text style={styles.label}>{element.placeholder || 'Checkbox Option'}</Text>
            </View>
        );
    }

    if (element.type === 'table') {
        const columns = element.tableColumns || [];
        const rows = element.tableRows || [];
        const align = element.styles?.textAlign || 'left';

        return (
            <View style={styles.fieldContainer}>
                {element.label && <Text style={styles.label}>{element.label}</Text>}
                <View style={styles.table}>
                    {/* Header */}
                    <View style={[styles.tableRow, styles.tableHeader]}>
                        {columns.length > 0 ? columns.map((col, i) => (
                            <Text key={col.id} style={[styles.tableCell, i === columns.length - 1 ? styles.lastCell : {}, { textAlign: align }]}>
                                {col.header}
                            </Text>
                        )) : (
                            <Text style={styles.tableCell}>No columns</Text>
                        )}
                    </View>
                    {/* Rows */}
                    {rows.length > 0 ? rows.map((row, rowIndex) => (
                        <View key={rowIndex} style={styles.tableRow}>
                            {columns.map((_, colIndex) => (
                                <Text key={colIndex} style={[styles.tableCell, colIndex === columns.length - 1 ? styles.lastCell : {}, { textAlign: align }]}>
                                    {row[colIndex] || ''}
                                </Text>
                            ))}
                        </View>
                    )) : (
                        <View style={styles.tableRow}>
                            <Text style={[styles.tableCell, styles.lastCell]}>No rows</Text>
                        </View>
                    )}
                </View>
            </View>
        );
    }

    // Layouts
    if (element.type.startsWith('layout-')) {
        const columns = (element as any).columns as FormElement[][]; // Assuming this structure is passed
        return (
            <View style={[styles.row, { marginBottom: 12 }]}>
                {columns && columns.map((colItems, idx) => (
                    <View key={idx} style={styles.col}>
                        {colItems.map(item => (
                            <RenderElement key={item.id} element={item} inputStyle={activeStyle} />
                        ))}
                    </View>
                ))}
            </View>
        );
    }

    // Standard Fields (text, email, number, textarea, date)
    const isTextArea = element.type === 'textarea';

    return (
        <View style={styles.fieldContainer}>
            <Text style={styles.label}>
                {element.label} {element.required && '*'}
            </Text>

            {isTextArea ? (
                <View style={[
                    activeStyle === 'box' ? styles.inputBox : styles.inputUnderline,
                    { height: activeStyle === 'box' ? 60 : 60 } // Taller for textarea
                ]} />
            ) : (
                <View style={activeStyle === 'box' ? styles.inputBox : styles.inputUnderline} />
            )}
        </View>
    );
};

export const FormPDFDocument = ({ title, elements }: FormPDFProps) => (
    <Document>
        <Page size="A4" style={styles.page}>
            <View style={styles.header}>
                <Text style={styles.title}>{title}</Text>
                <Text style={{ fontSize: 10, color: '#6B7280' }}>Generated by FormCraft</Text>
            </View>

            <View>
                {elements.map(el => (
                    <RenderElement key={el.id} element={el} />
                ))}
            </View>
        </Page>
    </Document>
);
