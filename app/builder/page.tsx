'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import {
    DndContext,
    DragOverlay,
    useDraggable,
    useDroppable,
    DragEndEvent,
    DragStartEvent,
    DragOverEvent,
    closestCenter,
    PointerSensor,
    useSensor,
    useSensors,
    defaultDropAnimationSideEffects,
    DropAnimation,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    useSortable,
    verticalListSortingStrategy,
    horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
    Type,
    Hash,
    Mail,
    CheckSquare,
    Calendar,
    AlignLeft,
    AlignCenter,
    AlignRight,
    GripVertical,
    Trash2,
    Settings,
    Plus,
    ArrowLeft,
    Save,
    Download,
    Layout,
    Columns,
    Minus,
    Type as TypeIcon,
    SeparatorHorizontal,
    Pilcrow,
    Table as TableIcon,
    Eye,
    Users,
    Share2,
} from 'lucide-react';
import {
    clsx,
    type ClassValue
} from 'clsx';
import { twMerge } from 'tailwind-merge';
import ProfileMenu from '../components/ProfileMenu';
import { pdf } from '@react-pdf/renderer';
import { FormPDFDocument } from './PDFDocument';

// --- Utilities ---
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

function generateId() {
    return Math.floor(Math.random() * 10001).toString();
}

// --- Types ---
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
    // For containers
    children?: FormElement[];
    // Styling
    inputStyle?: 'box' | 'underline';
    // Table
    tableColumns?: { id: string; header: string }[];
    tableRows?: string[][]; // 2D array for default values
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

// --- Icons Mapping ---
const iconMap: Record<string, any> = {
    text: Type,
    number: Hash,
    email: Mail,
    textarea: AlignLeft,
    checkbox: CheckSquare,
    date: Calendar,
    paragraph: Pilcrow,
    separator: SeparatorHorizontal,
    table: TableIcon,
    'layout-1': Layout,
    'layout-2': Columns,
    'layout-3': Columns,
    'layout-4': Columns,
};

// --- Sidebar Item ---
function SidebarItem({ type, label }: { type: ElementType; label: string }) {
    const Icon = iconMap[type] || Type;
    const { attributes, listeners, setNodeRef } = useDraggable({
        id: `sidebar-${type}`,
        data: { type, label, isSidebarItem: true },
    });

    return (
        <div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            className="flex items-center p-3 mb-2 bg-white border border-gray-200 rounded-lg cursor-grab hover:bg-gray-50 hover:shadow-sm transition-all"
        >
            <Icon className="w-5 h-5 mr-3 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">{label}</span>
            <GripVertical className="w-4 h-4 ml-auto text-gray-300" />
        </div>
    );
}

// --- Sortable Element ---
function SortableElement({
    element,
    isSelected,
    onSelect,
    onDelete,
    onUpdate,
    children
}: {
    element: FormElement;
    isSelected: boolean;
    onSelect: (e: React.MouseEvent) => void;
    onDelete: (e: React.MouseEvent) => void;
    onUpdate?: (id: string, updates: Partial<FormElement>) => void;
    children?: React.ReactNode;
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: element.id,
        data: { ...element }
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1,
    };

    const Icon = iconMap[element.type] || Type;

    // Layout container handling
    if (element.type.startsWith('layout-')) {
        const cols = parseInt(element.type.split('-')[1]);

        return (
            <div
                ref={setNodeRef}
                style={style}
                onClick={onSelect}
                className={cn(
                    "relative group mb-4 border rounded-lg transition-all",
                    isSelected ? "border-blue-500 ring-2 ring-blue-100" : "border-dashed border-gray-300 hover:border-blue-300",
                    "bg-white"
                )}
            >
                {/* Drag Handle & Delete for Layout */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center space-x-1 bg-gray-100 rounded px-2 py-1 opacity-0 group-hover:opacity-100 z-10 transition-opacity">
                    <div {...attributes} {...listeners} className="cursor-grab hover:text-blue-600 p-0.5"><GripVertical className="w-4 h-4" /></div>
                    <div onClick={onDelete} className="cursor-pointer hover:text-red-500 p-0.5"><Trash2 className="w-4 h-4" /></div>
                </div>

                <div className={`grid gap-4 p-4`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
                    {children}
                </div>
            </div>
        );
    }

    // Regular Field
    const isUnderline = element.inputStyle === 'underline';

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={cn(
                "relative group p-4 mb-3 bg-white border rounded-lg cursor-pointer transition-all",
                isSelected ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-200 hover:border-blue-300",
                isDragging && "shadow-lg ring-2 ring-blue-500/20"
            )}
            onClick={onSelect}
        >
            <div
                {...attributes}
                {...listeners}
                className="absolute top-1/2 -left-3 -translate-y-1/2 p-1.5 rounded bg-gray-100 text-gray-400 opacity-0 group-hover:opacity-100 cursor-grab hover:text-gray-600 hover:bg-gray-200 transition-all touch-none z-10"
            >
                <GripVertical className="w-4 h-4" />
            </div>

            <div className="space-y-2 pointer-events-none">
                {/* Label */}
                {(element.type !== 'paragraph' && element.type !== 'separator') && (
                    <label className="flex items-center text-sm font-medium text-gray-700">
                        <Icon className="w-4 h-4 mr-2 text-gray-400" />
                        {element.label}
                        {element.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                )}

                {/* Content Renderers */}
                {element.type === 'textarea' ? (
                    <div className={cn(
                        "w-full h-20 px-3 py-2 text-gray-400 text-sm",
                        isUnderline
                            ? "bg-transparent border-b border-gray-300 rounded-none px-0 resize-none"
                            : "bg-gray-50 border border-gray-200 rounded"
                    )}>
                        {element.placeholder}
                    </div>
                ) : element.type === 'checkbox' ? (
                    <div className="flex items-center">
                        <div className="w-4 h-4 border border-gray-300 rounded bg-gray-50 mr-2"></div>
                        <span className="text-sm text-gray-500">{element.placeholder}</span>
                    </div>
                ) : element.type === 'paragraph' ? (
                    <p style={{
                        color: element.styles?.color || '#4B5563',
                        fontSize: element.styles?.fontSize ? `${element.styles.fontSize}px` : '14px',
                        fontStyle: element.styles?.fontStyle || 'normal',
                        marginTop: element.styles?.marginTop ? `${element.styles.marginTop}px` : '0px',
                        marginBottom: element.styles?.marginBottom ? `${element.styles.marginBottom}px` : '0px',
                    }}>
                        {element.placeholder || 'Enter your text here...'}
                    </p>
                ) : element.type === 'separator' ? (
                    <hr className="border-gray-300" />
                ) : element.type === 'table' ? (
                    <div className="border rounded overflow-hidden">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-700 font-medium">
                                <tr>
                                    {element.tableColumns?.map((col) => (
                                        <th key={col.id} className="px-3 py-2 border-b" style={{ textAlign: element.styles?.textAlign as any || 'left' }}>
                                            {col.header}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {element.tableRows?.map((row, rowIndex) => (
                                    <tr key={rowIndex} className="border-b last:border-0">
                                        {row.map((cell, cellIndex) => (
                                            <td key={cellIndex} className="px-3 py-2 border-r last:border-r-0">
                                                <input
                                                    type="text"
                                                    value={cell}
                                                    onChange={(e) => {
                                                        const newVal = e.target.value;
                                                        const newRows = [...(element.tableRows || [])];
                                                        newRows[rowIndex] = [...newRows[rowIndex]];
                                                        newRows[rowIndex][cellIndex] = newVal;
                                                        onUpdate?.(element.id, { tableRows: newRows });
                                                    }}
                                                    className="w-full bg-transparent border-none focus:ring-0 p-0 text-gray-600"
                                                    style={{
                                                        textAlign: element.styles?.textAlign as any || 'left',
                                                    }}
                                                    placeholder="Value..."
                                                    // Prevent drag start on input
                                                    onPointerDown={(e) => e.stopPropagation()}
                                                />
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className={cn(
                        "w-full h-10 px-3 flex items-center text-sm",
                        isUnderline
                            ? "bg-transparent border-b border-gray-300 rounded-none px-0"
                            : "bg-gray-50 border border-gray-200 rounded"
                    )}>
                        <span className="text-gray-400">{element.placeholder || `Enter ${element.label?.toLowerCase()}...`}</span>
                    </div>
                )}
            </div>


            <button
                onClick={onDelete}
                className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md opacity-0 group-hover:opacity-100 transition-all"
                title="Delete field"
            >
                <Trash2 className="w-4 h-4" />
            </button>
        </div>
    );
}

// --- Container / Column ---
function DroppableContainer({
    id,
    items,
    selectedId,
    onSelect,
    onDeleteField,
    onUpdateField,
    inputStyle
}: {
    id: string;
    items: FormElement[];
    selectedId: string | null;
    onSelect: (id: string | null) => void;
    onDeleteField: (id: string) => void;
    onUpdateField?: (id: string, updates: Partial<FormElement>) => void;
    inputStyle: 'box' | 'underline';
}) {
    const { setNodeRef } = useDroppable({ id });

    return (
        <SortableContext id={id} items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
            <div ref={setNodeRef} className="min-h-[100px] h-full rounded bg-gray-50/50 p-2 border border-transparent transition-colors hover:border-gray-200">
                {items.map((el) => {
                    if (el.type.startsWith('layout-')) {
                        const cols = parseInt(el.type.split('-')[1]);
                        return (
                            <SortableElement
                                key={el.id}
                                element={el}
                                isSelected={selectedId === el.id}
                                onSelect={(e) => { e.stopPropagation(); onSelect(el.id); }}
                                onDelete={(e) => { e.stopPropagation(); onDeleteField(el.id); }}
                                onUpdate={onUpdateField}
                            >
                                {Array.from({ length: cols }).map((_, colIndex) => (
                                    <DroppableContainer
                                        key={`${el.id}-col-${colIndex}`}
                                        id={`${el.id}-col-${colIndex}`}
                                        items={(el as any).columns?.[colIndex] || []}
                                        selectedId={selectedId}
                                        onSelect={onSelect}
                                        onDeleteField={onDeleteField}
                                        onUpdateField={onUpdateField}
                                        inputStyle={el.inputStyle || 'box'}
                                    />
                                ))}
                            </SortableElement>
                        );
                    }

                    return (
                        <SortableElement
                            key={el.id}
                            element={el}
                            isSelected={selectedId === el.id}
                            onSelect={(e) => { e.stopPropagation(); onSelect(el.id); }}
                            onDelete={(e) => { e.stopPropagation(); onDeleteField(el.id); }}
                        />
                    );
                })}
                {items.length === 0 && (
                    <div className="h-full flex items-center justify-center text-xs text-gray-300 italic min-h-[50px]">
                        Drop here
                    </div>
                )}
            </div>
        </SortableContext>
    );
}

// --- Main Page ---
export default function BuilderPage() {
    // We'll store the top-level elements. 
    // Layout elements will have a special `columns` array, each containing a list of FormElements.
    // This recursive structure allows nesting.
    const [elements, setElements] = useState<FormElement[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [activeDragItem, setActiveDragItem] = useState<{ type: ElementType; label: string } | null>(null);
    const [formTitle, setFormTitle] = useState('Untitled Form');

    const handleSave = () => {
        // Simulation of save
        console.log('Saving form:', { title: formTitle, elements });
        // In a real app, this would be a toast
        alert('Form saved successfully!');
    };

    const handleExportPDF = async () => {
        const doc = <FormPDFDocument title={formTitle} elements={elements} />;
        const blob = await pdf(doc).toBlob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${formTitle.replace(/\s+/g, '-').toLowerCase()}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handlePreviewPDF = async () => {
        const doc = <FormPDFDocument title={formTitle} elements={elements} />;
        const blob = await pdf(doc).toBlob();
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
    };

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
    );

    // Helper to find element and its parent array
    const findElement = (id: string, list: FormElement[]): { item: FormElement; parent: FormElement[]; index: number } | null => {
        for (let i = 0; i < list.length; i++) {
            if (list[i].id === id) return { item: list[i], parent: list, index: i };

            // Check columns if layout
            if ((list[i] as any).columns) {
                for (const col of (list[i] as any).columns) {
                    const found = findElement(id, col);
                    if (found) return found;
                }
            }
        }
        return null;
    };

    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event;
        if (active.data.current?.isSidebarItem) {
            setActiveDragItem({
                type: active.data.current.type,
                label: active.data.current.label
            });
        } else {
            // Find existing item label for overlay
            const found = findElement(active.id as string, elements);
            if (found) {
                setActiveDragItem({ type: found.item.type, label: found.item.label || '' });
            }
        }
    };

    const handleDragOver = (event: DragOverEvent) => {
        // With nested lists, DragOver is critical for moving items between containers visually
        // For this implementation, we might stick to handling everything in DragEnd to avoid complex state updates during drag
        // UNLESS we are moving between different sorting contexts.
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveDragItem(null);

        if (!over) return;

        // 1. New Item Dropped
        if (active.data.current?.isSidebarItem) {
            const type = active.data.current.type as ElementType;
            const newElement: FormElement = {
                id: `el-${generateId()}`,
                type,
                label: type === 'separator' ? 'Separator' : type === 'paragraph' ? 'Paragraph' : `New ${active.data.current.label}`,
                placeholder: type === 'paragraph' ? 'Edit this text in the properties panel.' : type === 'separator' ? '' : '',
                required: false,
                ...(type.startsWith('layout-') ? {
                    columns: Array.from({ length: parseInt(type.split('-')[1]) }).map(() => [])
                } : {}),
                ...(type === 'table' ? {
                    tableColumns: [
                        { id: generateId(), header: 'Column 1' },
                        { id: generateId(), header: 'Column 2' },
                        { id: generateId(), header: 'Column 3' }
                    ],
                    tableRows: [
                        ['', '', ''],
                        ['', '', ''],
                        ['', '', '']
                    ],
                } : {})
            };

            // Validate drop target
            // If dropped on 'root', add to top level
            if (over.id === 'root') {
                setElements(prev => [...prev, newElement]);
                setSelectedId(newElement.id);
                return;
            }

            // If dropped on a container (column)
            // ID format: 'el-XXXX-col-Y'
            if (over.id.toString().includes('-col-')) {
                // Find the layout element and update its specific column
                // The over.id IS the container ID.
                // We need to find the parent layout of this column.
                const [layoutId, colIndexStr] = over.id.toString().split('-col-');
                const colIndex = parseInt(colIndexStr);

                setElements(prev => {
                    const deepClone = JSON.parse(JSON.stringify(prev));
                    const layoutNode = findElement(layoutId, deepClone);
                    if (layoutNode) {
                        (layoutNode.item as any).columns[colIndex].push(newElement);
                    }
                    return deepClone;
                });
                setSelectedId(newElement.id);
                return;
            }

            // If not dropped on a container, maybe dropped ON existing item to sort?
            // If dropped on an item in root:
            const overInfo = findElement(over.id as string, elements);
            if (overInfo) {
                // Insert after or before overInfo.parent index
                setElements(prev => {
                    const deepClone = JSON.parse(JSON.stringify(prev));
                    const targetInfo = findElement(over.id as string, deepClone);
                    if (targetInfo) {
                        targetInfo.parent.splice(targetInfo.index + 1, 0, newElement);
                    }
                    return deepClone;
                });
                setSelectedId(newElement.id);
                return;
            }
        }

        // 2. Reordering Existing Items
        if (active.id !== over.id) {
            setElements((prev) => {
                const deepClone = JSON.parse(JSON.stringify(prev));
                const activeInfo = findElement(active.id as string, deepClone);
                const overInfo = findElement(over.id as string, deepClone);

                if (activeInfo && overInfo) {
                    // Moving within same list
                    if (activeInfo.parent === overInfo.parent) {
                        const oldIndex = activeInfo.index;
                        const newIndex = overInfo.index;
                        // We can't use arrayMove on reference, need to mutate parent directly
                        const [movedItem] = activeInfo.parent.splice(oldIndex, 1);
                        activeInfo.parent.splice(newIndex, 0, movedItem);
                    } else {
                        // Moving to different list
                        const [movedItem] = activeInfo.parent.splice(activeInfo.index, 1);
                        overInfo.parent.splice(overInfo.index, 0, movedItem);
                    }
                } else if (activeInfo && over.id.toString().includes('-col-')) {
                    // Moving item INTO an empty column
                    const [layoutId, colIndexStr] = over.id.toString().split('-col-');
                    const colIndex = parseInt(colIndexStr);
                    const layoutNode = findElement(layoutId, deepClone);
                    if (layoutNode) {
                        const [movedItem] = activeInfo.parent.splice(activeInfo.index, 1);
                        (layoutNode.item as any).columns[colIndex].push(movedItem);
                    }
                }
                return deepClone;
            });
        }
    };

    const deleteElement = (id: string) => {
        setElements(prev => {
            const deepClone = JSON.parse(JSON.stringify(prev));
            const recursiveDelete = (list: FormElement[]) => {
                const idx = list.findIndex(el => el.id === id);
                if (idx !== -1) {
                    list.splice(idx, 1);
                    return true;
                }
                for (const item of list) {
                    if (item.children) {
                        if (recursiveDelete(item.children)) return true;
                    }
                    if ((item as any).columns) {
                        for (const col of (item as any).columns) {
                            if (recursiveDelete(col)) return true;
                        }
                    }
                }
                return false;
            };
            recursiveDelete(deepClone);
            return deepClone;
        });
        if (selectedId === id) setSelectedId(null);
    };

    const updateElement = (id: string, updates: Partial<FormElement>) => {
        setElements(prev => {
            const deepClone = JSON.parse(JSON.stringify(prev));
            const info = findElement(id, deepClone);
            if (info) {
                if (updates.styles && info.item.styles) {
                    updates.styles = { ...info.item.styles, ...updates.styles };
                }
                Object.assign(info.item, updates);
            }
            return deepClone;
        });
    };

    // --- Form Settings Modal ---
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    // Find selected item for properties
    const selectedElementInfo = selectedId ? findElement(selectedId, elements) : null;
    const selectedElement = selectedElementInfo?.item;

    const dropAnimation: DropAnimation = {
        sideEffects: defaultDropAnimationSideEffects({
            styles: {
                active: {
                    opacity: '0.5',
                },
            },
        }),
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
        >
            <div className="flex flex-col h-screen bg-gray-100 font-sans">
                {/* Header */}
                <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between shrink-0 z-20">
                    <div className="flex items-center space-x-4">
                        <Link href="/" className="text-gray-500 hover:text-gray-700 transition-colors">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                                <Layout className="w-5 h-5" />
                            </div>
                            <div>
                                <input
                                    type="text"
                                    value={formTitle}
                                    onChange={(e) => setFormTitle(e.target.value)}
                                    className="text-lg font-bold text-gray-900 border-none focus:ring-0 p-0 hover:bg-gray-50 rounded bg-transparent w-64"
                                />
                                <div className="flex items-center space-x-2">
                                    <p className="text-xs text-gray-500">A4 Printable • Draft</p>
                                    <button onClick={() => setIsSettingsOpen(true)} className="text-gray-400 hover:text-gray-600">
                                        <Settings className="w-3 h-3" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center space-x-3">
                        <button
                            onClick={handleSave}
                            className="flex items-center px-4 py-2 border border-blue-200 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            Save Draft
                        </button>
                        <button
                            onClick={handleExportPDF}
                            className="flex items-center px-4 py-2 bg-slate-900 rounded-lg text-sm font-medium text-white hover:bg-slate-800 shadow-sm transition-colors"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Export PDF
                        </button>
                        <div className="h-8 w-px bg-gray-200 mx-2"></div>
                        <ProfileMenu />
                    </div>
                </header>

                <div className="flex flex-1 overflow-hidden">
                    {/* Sidebar */}
                    <aside className="w-72 bg-white border-r border-gray-200 flex flex-col shrink-0 z-10 shadow-sm">
                        <div className="p-4 border-b border-gray-100">
                            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Modules</div>
                            <div className="relative">
                                <input className="w-full bg-gray-50 border border-gray-200 rounded px-3 py-2 text-sm" placeholder="Search..." />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-6">
                            <div>
                                <h3 className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-3 flex items-center">
                                    <Layout className="w-3 h-3 mr-1" /> Layouts
                                </h3>
                                <div className="grid grid-cols-2 gap-2">
                                    <SidebarItem type="layout-1" label="1 Column" />
                                    <SidebarItem type="layout-2" label="2 Columns" />
                                    <SidebarItem type="layout-3" label="3 Columns" />
                                    <SidebarItem type="layout-4" label="4 Columns" />
                                    <SidebarItem type="separator" label="Separator" />
                                </div>
                            </div>

                            <div>
                                <h3 className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-3 flex items-center">
                                    <TypeIcon className="w-3 h-3 mr-1" /> Content
                                </h3>
                                <div className="space-y-2">
                                    <SidebarItem type="paragraph" label="Paragraph" />
                                </div>
                            </div>

                            <div>
                                <h3 className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-3 flex items-center">
                                    <CheckSquare className="w-3 h-3 mr-1" /> Fields
                                </h3>
                                <div className="space-y-2">
                                    <SidebarItem type="text" label="Text Input" />
                                    <SidebarItem type="textarea" label="Text Area" />
                                    <SidebarItem type="number" label="Number" />
                                    <SidebarItem type="email" label="Email" />
                                    <SidebarItem type="date" label="Date" />
                                    <SidebarItem type="checkbox" label="Checkbox" />
                                    <SidebarItem type="table" label="Data Table" />
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Canvas Area */}
                    <main className="flex-1 overflow-y-auto p-8 bg-gray-100 relative flex justify-center">
                        {/* A4 Paper Container */}
                        {/* A4 is 210mm x 297mm. At 96DPI approx 794px x 1123px */}
                        <div
                            className="w-[210mm] min-h-[297mm] bg-white shadow-2xl transition-all relative flex flex-col"
                            onClick={() => setSelectedId(null)}
                        >
                            {/* Header/Footer safe area simulation? */}
                            <div className="p-12 flex-1">
                                <DroppableContainer
                                    id="root"
                                    items={elements}
                                    selectedId={selectedId}
                                    onSelect={setSelectedId}
                                    onDeleteField={deleteElement}
                                    onUpdateField={updateElement}
                                    inputStyle="box"
                                />
                            </div>
                        </div>
                    </main>

                    {/* Properties Panel */}
                    <aside className="w-80 bg-white border-l border-gray-200 flex flex-col shrink-0 z-10 transition-all">
                        <div className="p-4 border-b border-gray-200 bg-gray-50/50">
                            <h2 className="font-semibold text-gray-900">
                                {selectedElement ? 'Properties' : 'Form Settings'}
                            </h2>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6">
                            {selectedElement ? (
                                <div className="space-y-6">
                                    <div className="space-y-4">
                                        <label className="block">
                                            <span className="text-xs font-semibold text-gray-500 uppercase">Type</span>
                                            <div className="mt-1 text-sm font-medium text-gray-900 capitalize px-3 py-2 bg-gray-100 rounded">
                                                {selectedElement.type.replace('-', ' ')}
                                            </div>
                                        </label>

                                        {(selectedElement.type !== 'separator' && !selectedElement.type.startsWith('layout-')) && (
                                            <label className="block">
                                                <span className="text-xs font-semibold text-gray-500 uppercase">Label</span>
                                                <input
                                                    type="text"
                                                    value={selectedElement.label || ''}
                                                    onChange={(e) => updateElement(selectedElement.id, { label: e.target.value })}
                                                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-sm shadow-sm placeholder-gray-400
                                    focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                                />
                                            </label>
                                        )}

                                        {(selectedElement.type === 'paragraph' || selectedElement.type === 'text' || selectedElement.type === 'textarea' || selectedElement.type === 'email') && (
                                            <label className="block">
                                                <span className="text-xs font-semibold text-gray-500 uppercase">
                                                    {selectedElement.type === 'paragraph' ? 'Content' : 'Placeholder'}
                                                </span>
                                                <textarea
                                                    value={selectedElement.placeholder || ''}
                                                    onChange={(e) => updateElement(selectedElement.id, { placeholder: e.target.value })}
                                                    rows={4}
                                                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-sm shadow-sm placeholder-gray-400
                                    focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                                />
                                            </label>
                                        )}

                                        {!selectedElement.type.startsWith('layout-') && selectedElement.type !== 'paragraph' && selectedElement.type !== 'separator' && selectedElement.type !== 'table' && (
                                            <div className="space-y-4">
                                                <div className="flex items-center">
                                                    <input
                                                        id="required-checkbox"
                                                        type="checkbox"
                                                        checked={selectedElement.required || false}
                                                        onChange={(e) => updateElement(selectedElement.id, { required: e.target.checked })}
                                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                                    />
                                                    <label htmlFor="required-checkbox" className="ml-2 block text-sm text-gray-900">
                                                        Required Field
                                                    </label>
                                                </div>

                                                <div className="pt-4 border-t border-gray-100">
                                                    <span className="text-xs font-semibold text-gray-500 uppercase mb-2 block">Input Style</span>
                                                    <div className="grid grid-cols-2 gap-3">
                                                        <button
                                                            onClick={() => updateElement(selectedElement.id, { inputStyle: 'box' })}
                                                            className={cn(
                                                                "flex flex-col items-center p-2 border rounded-lg transition-all",
                                                                (!selectedElement.inputStyle || selectedElement.inputStyle === 'box')
                                                                    ? "border-blue-500 bg-blue-50"
                                                                    : "border-gray-200 hover:bg-gray-50"
                                                            )}
                                                        >
                                                            <div className="w-full h-4 bg-white border border-gray-300 rounded mb-1"></div>
                                                            <span className="text-[10px] text-gray-600">Box</span>
                                                        </button>
                                                        <button
                                                            onClick={() => updateElement(selectedElement.id, { inputStyle: 'underline' })}
                                                            className={cn(
                                                                "flex flex-col items-center p-2 border rounded-lg transition-all",
                                                                selectedElement.inputStyle === 'underline'
                                                                    ? "border-blue-500 bg-blue-50"
                                                                    : "border-gray-200 hover:bg-gray-50"
                                                            )}
                                                        >
                                                            <div className="w-full h-4 bg-transparent border-b border-gray-300 mb-1"></div>
                                                            <span className="text-[10px] text-gray-600">Underline</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {selectedElement.type === 'paragraph' && (
                                            <div className="pt-4 border-t border-gray-100 space-y-4">
                                                <div>
                                                    <span className="text-xs font-semibold text-gray-500 uppercase mb-2 block">Typography</span>
                                                    <div className="grid grid-cols-2 gap-3">
                                                        <div>
                                                            <label className="text-[10px] text-gray-400 mb-1 block">Size (px)</label>
                                                            <input
                                                                type="number"
                                                                min="10"
                                                                max="40"
                                                                value={selectedElement.styles?.fontSize || 14}
                                                                onChange={(e) => updateElement(selectedElement.id, {
                                                                    styles: { ...selectedElement.styles, fontSize: parseInt(e.target.value) }
                                                                })}
                                                                className="w-full px-2 py-1 text-sm border border-gray-200 rounded"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="text-[10px] text-gray-400 mb-1 block">Color</label>
                                                            <div className="flex items-center space-x-2">
                                                                <input
                                                                    type="color"
                                                                    value={selectedElement.styles?.color || '#4B5563'}
                                                                    onChange={(e) => updateElement(selectedElement.id, {
                                                                        styles: { ...selectedElement.styles, color: e.target.value }
                                                                    })}
                                                                    className="w-8 h-8 p-0 border-0 rounded cursor-pointer"
                                                                />
                                                                <span className="text-xs text-gray-500">{selectedElement.styles?.color || '#4B5563'}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="text-[10px] text-gray-400 mb-1 block">Style</label>
                                                    <div className="flex space-x-2">
                                                        <button
                                                            onClick={() => updateElement(selectedElement.id, {
                                                                styles: { ...selectedElement.styles, fontStyle: 'normal' }
                                                            })}
                                                            className={cn(
                                                                "px-3 py-1 text-xs border rounded",
                                                                (!selectedElement.styles?.fontStyle || selectedElement.styles?.fontStyle === 'normal')
                                                                    ? "border-blue-500 bg-blue-50 text-blue-700"
                                                                    : "border-gray-200"
                                                            )}
                                                        >
                                                            Normal
                                                        </button>
                                                        <button
                                                            onClick={() => updateElement(selectedElement.id, {
                                                                styles: { ...selectedElement.styles, fontStyle: 'italic' }
                                                            })}
                                                            className={cn(
                                                                "px-3 py-1 text-xs border rounded italic",
                                                                selectedElement.styles?.fontStyle === 'italic'
                                                                    ? "border-blue-500 bg-blue-50 text-blue-700"
                                                                    : "border-gray-200"
                                                            )}
                                                        >
                                                            Italic
                                                        </button>
                                                        <button
                                                            onClick={() => updateElement(selectedElement.id, {
                                                                styles: { ...selectedElement.styles, fontStyle: 'bold' }
                                                            })}
                                                            className={cn(
                                                                "px-3 py-1 text-xs border rounded font-bold",
                                                                selectedElement.styles?.fontStyle === 'bold'
                                                                    ? "border-blue-500 bg-blue-50 text-blue-700"
                                                                    : "border-gray-200"
                                                            )}
                                                        >
                                                            Bold
                                                        </button>
                                                    </div>
                                                </div>

                                                <div>
                                                    <span className="text-xs font-semibold text-gray-500 uppercase mb-2 block">Spacing</span>
                                                    <div className="grid grid-cols-2 gap-3">
                                                        <div>
                                                            <label className="text-[10px] text-gray-400 mb-1 block">Top (px)</label>
                                                            <input
                                                                type="number"
                                                                value={selectedElement.styles?.marginTop || 0}
                                                                onChange={(e) => updateElement(selectedElement.id, {
                                                                    styles: { ...selectedElement.styles, marginTop: parseInt(e.target.value) }
                                                                })}
                                                                className="w-full px-2 py-1 text-sm border border-gray-200 rounded"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="text-[10px] text-gray-400 mb-1 block">Bottom (px)</label>
                                                            <input
                                                                type="number"
                                                                value={selectedElement.styles?.marginBottom || 0}
                                                                onChange={(e) => updateElement(selectedElement.id, {
                                                                    styles: { ...selectedElement.styles, marginBottom: parseInt(e.target.value) }
                                                                })}
                                                                className="w-full px-2 py-1 text-sm border border-gray-200 rounded"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Table Properties */}
                                        {selectedElement.type === 'table' && (
                                            <div className="pt-4 border-t border-gray-100 space-y-4">
                                                {/* Columns */}
                                                <div>
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="text-xs font-semibold text-gray-500 uppercase">Columns</span>
                                                        <button
                                                            onClick={() => {
                                                                const newColId = generateId();
                                                                const newCols = [...(selectedElement.tableColumns || []), { id: newColId, header: 'New Column' }];
                                                                const newRows = (selectedElement.tableRows || []).map(row => [...row, '']);
                                                                updateElement(selectedElement.id, { tableColumns: newCols, tableRows: newRows });
                                                            }}
                                                            className="text-xs text-blue-600 hover:text-blue-700 flex items-center font-medium"
                                                        >
                                                            <Plus className="w-3 h-3 mr-1" /> Add
                                                        </button>
                                                    </div>
                                                    <div className="space-y-2">
                                                        {selectedElement.tableColumns?.map((col, idx) => (
                                                            <div key={col.id} className="flex items-center space-x-2">
                                                                <input
                                                                    type="text"
                                                                    value={col.header}
                                                                    onChange={(e) => {
                                                                        const newCols = [...(selectedElement.tableColumns || [])];
                                                                        newCols[idx] = { ...newCols[idx], header: e.target.value };
                                                                        updateElement(selectedElement.id, { tableColumns: newCols });
                                                                    }}
                                                                    className="flex-1 px-2 py-1 text-sm border border-gray-200 rounded"
                                                                />
                                                                <button
                                                                    onClick={() => {
                                                                        const newCols = [...(selectedElement.tableColumns || [])];
                                                                        newCols.splice(idx, 1);
                                                                        const newRows = (selectedElement.tableRows || []).map(row => {
                                                                            const r = [...row];
                                                                            r.splice(idx, 1);
                                                                            return r;
                                                                        });
                                                                        updateElement(selectedElement.id, { tableColumns: newCols, tableRows: newRows });
                                                                    }}
                                                                    className="text-gray-400 hover:text-red-500"
                                                                    disabled={(selectedElement.tableColumns?.length || 0) <= 1}
                                                                    title="Remove Column"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Rows */}
                                                <div>
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="text-xs font-semibold text-gray-500 uppercase">Rows</span>
                                                        <div className="flex items-center space-x-2">
                                                            <button
                                                                onClick={() => {
                                                                    const newRows = [...(selectedElement.tableRows || [])];
                                                                    newRows.push(new Array(selectedElement.tableColumns?.length || 0).fill(''));
                                                                    updateElement(selectedElement.id, { tableRows: newRows });
                                                                }}
                                                                className="p-1 hover:bg-gray-100 rounded text-blue-600"
                                                                title="Add Row"
                                                            >
                                                                <Plus className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    const newRows = [...(selectedElement.tableRows || [])];
                                                                    if (newRows.length > 1) {
                                                                        newRows.pop();
                                                                        updateElement(selectedElement.id, { tableRows: newRows });
                                                                    }
                                                                }}
                                                                className="p-1 hover:bg-gray-100 rounded text-red-500"
                                                                title="Remove Last Row"
                                                            >
                                                                <Minus className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {selectedElement.tableRows?.length || 0} rows. Edit cells on canvas.
                                                    </div>
                                                </div>

                                                {/* Alignment */}
                                                <div>
                                                    <span className="text-xs font-semibold text-gray-500 uppercase mb-2 block">Alignment</span>
                                                    <div className="flex items-center bg-gray-100 rounded p-1 w-max">
                                                        {['left', 'center', 'right'].map((align) => (
                                                            <button
                                                                key={align}
                                                                onClick={() => updateElement(selectedElement.id, { styles: { ...selectedElement.styles, textAlign: align as any } })}
                                                                className={cn(
                                                                    "p-1.5 rounded transition-all",
                                                                    (selectedElement.styles?.textAlign || 'left') === align ? "bg-white shadow text-blue-600" : "text-gray-500 hover:text-gray-700"
                                                                )}
                                                                title={`Align ${align}`}
                                                            >
                                                                {align === 'left' ? <AlignLeft className="w-4 h-4" /> : align === 'center' ? <AlignCenter className="w-4 h-4" /> : <AlignRight className="w-4 h-4" />}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center text-gray-400 mt-10">
                                    <Settings className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                    <p className="text-sm">Select an element to edit properties.</p>
                                    <p className="text-xs mt-2 text-gray-300">Click the gear icon in the header for global settings.</p>
                                </div>
                            )}
                        </div>
                    </aside>
                </div>

                <DragOverlay dropAnimation={dropAnimation}>
                    {activeDragItem ? (
                        <div className="flex items-center p-3 bg-white border border-blue-500 shadow-xl rounded-lg opacity-90 w-64 cursor-grabbing z-50">
                            <Type className="w-5 h-5 mr-3 text-blue-500" />
                            <span className="text-sm font-medium text-gray-900 capitalize">{activeDragItem.label}</span>
                        </div>
                    ) : null}
                </DragOverlay>

                {/* Form Settings Modal */}
                {
                    isSettingsOpen && (
                        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                                    <h3 className="font-semibold text-gray-900">Form Settings</h3>
                                    <button onClick={() => setIsSettingsOpen(false)} className="text-gray-400 hover:text-gray-600">
                                        <Minus className="w-5 h-5 rotate-45" /> {/* Close icon hack or use X */}
                                    </button>
                                </div>
                                <div className="p-6 space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Form Name</label>
                                        <input
                                            type="text"
                                            value={formTitle}
                                            onChange={(e) => setFormTitle(e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Share with others</label>
                                        <div className="flex space-x-2 mb-3">
                                            <input
                                                type="email"
                                                placeholder="Enter email address"
                                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
                                            />
                                            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                                                Invite
                                            </button>
                                        </div>

                                        <div className="bg-gray-50 rounded-lg border border-gray-200 p-3 space-y-3">
                                            <div className="flex items-center justify-between text-sm">
                                                <div className="flex items-center">
                                                    <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold mr-3 border border-orange-200">
                                                        JD
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900">John Doe (You)</p>
                                                        <p className="text-xs text-gray-500">Owner</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between text-sm">
                                                <div className="flex items-center">
                                                    <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold mr-3 border border-purple-200">
                                                        JS
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900">Jane Smith</p>
                                                        <p className="text-xs text-gray-500">Editor</p>
                                                    </div>
                                                </div>
                                                <button className="text-red-500 hover:text-red-700 text-xs">Remove</button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-2">
                                        <button className="flex items-center text-sm text-gray-600 hover:text-gray-900">
                                            <Share2 className="w-4 h-4 mr-2" />
                                            Copy Link
                                        </button>
                                        <button
                                            onClick={() => setIsSettingsOpen(false)}
                                            className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800"
                                        >
                                            Done
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                }

            </div >
        </DndContext >
    );
}

