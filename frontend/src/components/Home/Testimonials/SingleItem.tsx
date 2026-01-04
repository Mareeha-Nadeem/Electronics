import React from "react";
import { Testimonial } from "@/types/testimonial";

const SingleItem = ({ testimonial }: { testimonial: Testimonial }) => {
  return (
    <div className="shadow-testimonial bg-white rounded-[10px] py-7.5 px-4 sm:px-8.5 m-1">
      <div className="flex items-center gap-1 mb-5">
        {Array.from({ length: 5 }).map((_, i) => {
          const level = i + 1
          const filled = Math.round(testimonial.rating || 0) >= level
          return (
            <svg key={i} width={14} height={14} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M10 1.5l2.59 5.25 5.81.84-4.2 3.95.99 5.77L10 14.77 4.81 17.31l.99-5.77L1.6 7.59l5.81-.84L10 1.5z"
                fill={filled ? "#F59E0B" : "#E5E7EB"}
              />
            </svg>
          )
        })}
        <span className="text-sm text-gray-600 ml-2">({testimonial.rating || 0})</span>
      </div>

      <p className="text-dark mb-6">{testimonial.review}</p>

      <a href="#" className="flex items-center gap-4">
        <div className="w-12.5 h-12.5 rounded-full bg-blue flex items-center justify-center text-white font-bold text-sm">
          {testimonial.authorName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
        </div>

        <div>
          <h3 className="font-medium text-dark">{testimonial.authorName}</h3>
          <p className="text-custom-sm">{testimonial.authorRole}</p>
        </div>
      </a>
    </div>
  );
};

export default SingleItem;
