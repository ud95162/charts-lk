import React, {useEffect} from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Heading from '@tiptap/extension-heading';
import BulletList from '@tiptap/extension-bullet-list';
import OrderedList from '@tiptap/extension-ordered-list';
import ListItem from '@tiptap/extension-list-item';

const TextEditor = ({ value, onChange, placeholder = 'Type here...' }) => {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                // Disable the default list extensions since we're configuring them separately
                bulletList: false,
                orderedList: false,
                listItem: false,
            }),
            BulletList.configure({
                HTMLAttributes: {
                    class: 'tiptap-bullet-list',
                },
            }),
            OrderedList.configure({
                HTMLAttributes: {
                    class: 'tiptap-ordered-list',
                },
            }),
            ListItem,
            Link.configure({
                openOnClick: false,
            }),
            Image,
            TextStyle,
            Color,
            Heading.configure({
                levels: [1, 2, 3],
                HTMLAttributes: {
                    class: 'tiptap-heading',
                },
            })
        ],
        content: value || '',
        onUpdate({ editor }) {
            const html = editor.getHTML();
            onChange?.(html);
        },
    });

    useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            editor.commands.setContent(value || '');
        }
    }, [value, editor]);

    console.log("value: ", value)
    const applyStyle = (command, options = {}) => {
        if (editor) {
            editor.chain().focus()[command](options).run();
        }
    };

    const isActive = (name, attributes = {}) => {
        if (!editor) return false;
        return editor.isActive(name, attributes);
    };

    const colors = [
        '#000000', '#333333', '#666666', '#999999', '#CCCCCC', '#FFFFFF',
        '#FF0000', '#FF6600', '#FFCC00', '#FFFF00', '#66FF00', '#00FF00',
        '#00FFCC', '#00CCFF', '#0066FF', '#0000FF', '#6600FF', '#CC00FF',
    ];

    if (!editor) {
        return <div>Loading editor...</div>;
    }

    return (
        <div className="border border-gray-300 rounded-lg overflow-hidden">
            {/* Add custom styles to your global CSS or component CSS */}
            <style>{`
                .ProseMirror {
                    outline: none;
                }
                .ProseMirror .tiptap-bullet-list {
                    list-style-type: disc;
                    padding-left: 1.5rem;
                    margin: 0.5rem 0;
                }
                .ProseMirror .tiptap-ordered-list {
                    list-style-type: decimal;
                    padding-left: 1.5rem;
                    margin: 0.5rem 0;
                }
                .ProseMirror .tiptap-bullet-list li,
                .ProseMirror .tiptap-ordered-list li {
                    margin: 0.25rem 0;
                    padding-left: 0.25rem;
                }
                .ProseMirror .tiptap-heading {
                    font-weight: bold;
                    margin: 1rem 0 0.5rem 0;
                    line-height: 1.2;
                }
                .ProseMirror h1.tiptap-heading {
                    font-size: 2rem;
                }
                .ProseMirror h2.tiptap-heading {
                    font-size: 1.5rem;
                }
                .ProseMirror h3.tiptap-heading {
                    font-size: 1.25rem;
                }
            `}</style>

            <div className="flex flex-wrap items-center p-2 bg-gray-50 border-b border-gray-200 gap-1">
                <button
                    onClick={() => applyStyle('toggleBold')}
                    className={`p-2 hover:bg-gray-200 rounded font-bold ${isActive('bold') ? 'bg-gray-300' : ''}`}
                >
                    B
                </button>
                <button
                    onClick={() => applyStyle('toggleItalic')}
                    className={`p-2 hover:bg-gray-200 rounded italic ${isActive('italic') ? 'bg-gray-300' : ''}`}
                >
                    I
                </button>

                <div className="w-px h-6 bg-gray-300 mx-1"></div>

                <button
                    onClick={() => applyStyle('toggleBulletList')}
                    className={`p-2 hover:bg-gray-200 rounded ${isActive('bulletList') ? 'bg-gray-300' : ''}`}
                    title="Bullet List"
                >
                    •
                </button>
                <button
                    onClick={() => applyStyle('toggleOrderedList')}
                    className={`p-2 hover:bg-gray-200 rounded ${isActive('orderedList') ? 'bg-gray-300' : ''}`}
                    title="Numbered List"
                >
                    1.
                </button>

                <div className="w-px h-6 bg-gray-300 mx-1"></div>

                {[1, 2, 3].map(level => (
                    <button
                        key={level}
                        onClick={() => applyStyle('toggleHeading', { level })}
                        className={`p-2 hover:bg-gray-200 rounded font-bold ${isActive('heading', { level }) ? 'bg-gray-300' : ''}`}
                        title={`Heading ${level}`}
                    >
                        H{level}
                    </button>
                ))}

                <div className="w-px h-6 bg-gray-300 mx-1"></div>

                <button
                    onClick={() => {
                        const url = prompt('Enter URL');
                        if (url) applyStyle('setLink', { href: url });
                    }}
                    className={`p-2 hover:bg-gray-200 rounded ${isActive('link') ? 'bg-gray-300' : ''}`}
                    title="Add Link"
                >
                    🔗
                </button>
                <button
                    onClick={() => {
                        const url = prompt('Enter image URL');
                        if (url) applyStyle('setImage', { src: url });
                    }}
                    className="p-2 hover:bg-gray-200 rounded"
                    title="Add Image"
                >
                    🖼️
                </button>

                <div className="w-px h-6 bg-gray-300 mx-1"></div>

                <div className="flex gap-1">
                    {colors.map((color) => (
                        <button
                            key={color}
                            onClick={() => applyStyle('setColor', { color })}
                            style={{ backgroundColor: color }}
                            className={`w-5 h-5 rounded border border-gray-400 hover:scale-110 transition-transform ${
                                isActive('textStyle', { color }) ? 'ring-2 ring-blue-500' : ''
                            }`}
                            title={color}
                        />
                    ))}
                </div>
            </div>

            <div className="relative">
                <EditorContent
                    editor={editor}
                    className="p-4 min-h-[200px] max-h-[400px] overflow-y-auto"
                />
                {!editor?.getText() && (
                    <div className="absolute top-4 left-4 text-gray-400 pointer-events-none">
                        {placeholder}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TextEditor;