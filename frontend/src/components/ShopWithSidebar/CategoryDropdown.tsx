"use client";

import { useState } from "react";

type Category = {
  id: number;
  name: string;
  products: number;
};

type CategoryDropdownProps = {
  categories: Category[];
  onSelect?: (id: number) => void;
  title?: string;
};

const CategoryItem = ({
  category,
  selected,
  onClick,
}: {
  category: Category;
  selected: boolean;
  onClick: () => void;
}) => {
  return (
    <button
      onClick={onClick}
      className={`${
        selected && "text-blue"
      } group flex items-center justify-between ease-out duration-200 hover:text-blue`}
    >
      <div className="flex items-center gap-2">
        <div
          className={`flex items-center justify-center rounded w-4 h-4 border ${
            selected ? "border-blue bg-blue" : "bg-white border-gray-3"
          }`}
        >
          <svg
            className={selected ? "block" : "hidden"}
            width="10"
            height="10"
            viewBox="0 0 10 10"
          >
            <path
              d="M8.33317 2.5L3.74984 7.08333L1.6665 5"
              stroke="white"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <span>{category.name}</span>
      </div>

      <span
        className={`${
          selected ? "text-white bg-blue" : "bg-gray-2"
        } inline-flex rounded-[30px] text-custom-xs px-2`}
      >
        {category.products}
      </span>
    </button>
  );
};

const CategoryDropdown = ({
  categories,
  onSelect,
  title = "Category",
}: CategoryDropdownProps) => {
  const [toggleDropdown, setToggleDropdown] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  return (
    <div className="bg-white shadow-1 rounded-lg">
      <div
        onClick={() => setToggleDropdown(!toggleDropdown)}
        className={`cursor-pointer flex items-center justify-between py-3 pl-6 pr-5.5 ${
          toggleDropdown && "shadow-filter"
        }`}
      >
        <p className="text-dark">{title}</p>
        <svg
          className={`fill-current ease-out duration-200 ${
            toggleDropdown && "rotate-180"
          }`}
          width="24"
          height="24"
          viewBox="0 0 24 24"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M4.43 8.51c.27-.31.74-.35 1.06-.08L12 14.01l6.51-5.58c.31-.27.79-.23 1.06.08.27.31.23.79-.08 1.06l-7 6a.75.75 0 0 1-.98 0l-7-6c-.31-.27-.35-.75-.08-1.06z"
          />
        </svg>
      </div>

      <div
        className={`flex-col gap-3 py-6 pl-6 pr-5.5 ${
          toggleDropdown ? "flex" : "hidden"
        }`}
      >
        {categories.map((category) => (
          <CategoryItem
            key={category.id}
            category={category}
            selected={selectedId === category.id}
            onClick={() => {
              setSelectedId(category.id);
              onSelect?.(category.id);
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default CategoryDropdown;
