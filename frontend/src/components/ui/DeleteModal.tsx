import { Trash2, X } from 'lucide-react';

interface DeleteModalProps {
  title: string;
  id: string;
  onConfirm: (params: { id: string }) => Promise<void>;
  onClose: () => void;
}

export default function DeleteModal({ title, id, onConfirm, onClose }: DeleteModalProps) {
  return (
    <div className="absolute top-0 left-0 z-99 bg-white/2 h-screen w-screen flex items-center justify-center"
      onClick={onClose}
    >
      {/* Main Container - Standard Uniform Rounded Corners */}
      <div className="relative transform transition-all animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        
        <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-gray-100">
          
          {/* Close Button */}
          <button 
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Content */}
          <div className="flex gap-4 items-start mt-2">
            {/* Warning Icon */}
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500">
              <Trash2 className="h-5 w-5" />
            </div>

            <div className="flex-1">
              <h3 className="text-base font-semibold text-gray-900">Delete item</h3>
              <p className="mt-1 text-sm text-gray-500 leading-relaxed">
                Are you sure you want to delete <span className="font-semibold text-gray-700">"{title}"</span>? This action cannot be undone.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-5 flex justify-end gap-2">
            <button
              onClick={onClose}
              className="rounded-xl bg-gray-100 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-200 active:scale-95 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={() => onConfirm({id})}
              className="rounded-xl bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600 active:scale-95 transition-all cursor-pointer"
            >
              Delete
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}