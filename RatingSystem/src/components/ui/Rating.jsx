import { Star } from 'lucide-react';

export function Rating({
  value,
  onChange,
  readonly = false,
  size = 'md'
}) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className={`transition-colors duration-150 ${
            readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'
          }`}
          onClick={() => !readonly && onChange?.(star)}
          disabled={readonly}
        >
          <Star
            className={`${sizes[size]} ${
              star <= value
                ? 'text-yellow-400 fill-current'
                : 'text-gray-300'
            }`}
          />
        </button>
      ))}
      <span className="ml-2 text-sm font-medium text-gray-600">
        {value}/5
      </span>
    </div>
  );
}
