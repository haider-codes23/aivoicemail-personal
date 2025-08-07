import { useState } from 'react';

const businessCategories = [
  {
    image: "https://api.builder.io/api/v1/image/assets/TEMP/b344ec948baca7292142fe24f1085d052777d13e?width=538",
    url: '/restaurant-solution',
    title: "Restaurants",
    description: "Never miss a booking opportunity",
    alt: "Restaurant"
  },
  {
    image: "https://api.builder.io/api/v1/image/assets/TEMP/74fa1fa90d89ce5ae5933d6bdf8fefbd20717d7b?width=538",
    url: '/freight-solution',
    title: "Freight Brokers",
    description: "Receive more carrier quotes",
    alt: "Freight Brokers"
  },
  {
    image: "https://api.builder.io/api/v1/image/assets/TEMP/22de3d8dd4ea869fd39585097db6318921e4b324?width=538",
    url: '/real-estate-solution',
    title: "Real Estate Agencies",
    description: "Find more tenants",
    alt: "Real Estate"
  },
  {
    image: "https://api.builder.io/api/v1/image/assets/TEMP/c0d8e7cf55165e7af23f1d8fa0b21d5567f67ee9?width=538",
    url: '/restaurant-solution',
    title: "Hotels",
    description: "Maximize occupancy rates",
    alt: "Hotels"
  },
  {
    image: "https://api.builder.io/api/v1/image/assets/TEMP/409cac3223ed13f716a0ceec78350c1973f90269?width=538",
    url: '/freight-solution',
    title: "Car Repair Shops",
    description: "Book more service appointments",
    alt: "Car Repair"
  },
  {
    image: "https://api.builder.io/api/v1/image/assets/TEMP/22de3d8dd4ea869fd39585097db6318921e4b324?width=538",
    url: '/rreal-estate-solution',
    title: "Tradespeople",
    description: "Book more jobs",
    alt: "Tradespeople"
  }
];

export default function BusinessSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerView = 4.5; // Show 4.5 items on desktop

  const handlePrev = () => {
    setCurrentIndex(Math.max(0, currentIndex - 1));
  };

  const handleNext = () => {
    const maxIndex = Math.max(0, businessCategories.length - Math.floor(itemsPerView));
    setCurrentIndex(Math.min(maxIndex, currentIndex + 1));
  };

  return (
    <section className="py-16 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-end justify-between mb-12">
          <h2 className="text-2xl text-left lg:text-[36px] font-poppins font-[700] leading-[130%] text-[#171918] max-w-[557px]">
            Get an agent configured to your business
          </h2>

          {/* Navigation Arrows - Desktop Only */}
          <div className="hidden lg:flex gap-3">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="w-10 h-10 border border-[#0089DC] rounded-full flex items-center justify-center hover:bg-[#0089DC] hover:text-white transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Previous slide"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clipPath="url(#clip0_216_2528)">
                  <path d="M0.880717 12.6296C0.880984 12.6299 0.881205 12.6302 0.881518 12.6305L5.52713 17.2537C5.87516 17.6 6.43808 17.5987 6.78451 17.2507C7.1309 16.9026 7.12956 16.3397 6.78153 15.9933L3.66247 12.8894L22.4913 12.8894C22.9823 12.8894 23.3804 12.4913 23.3804 12.0003C23.3804 11.5093 22.9823 11.1112 22.4913 11.1112L3.66251 11.1112L6.78149 8.00726C7.12952 7.66087 7.13085 7.09795 6.78447 6.74992C6.43804 6.40181 5.87507 6.40061 5.52709 6.7469L0.881472 11.3701C0.881205 11.3704 0.880984 11.3707 0.880671 11.371C0.532464 11.7185 0.533576 12.2832 0.880717 12.6296Z" className="fill-[#0089DC] group-hover:fill-white" />
                </g>
                <defs>
                  <clipPath id="clip0_216_2528">
                    <rect width="22.7604" height="22.7604" fill="white" transform="translate(23.3804 23.3802) rotate(-180)" />
                  </clipPath>
                </defs>
              </svg>
            </button>
            <button
              onClick={handleNext}
              disabled={currentIndex >= businessCategories.length - Math.floor(itemsPerView)}
              className="w-10 h-10 border border-[#0089DC] rounded-full flex items-center justify-center hover:bg-[#0089DC] hover:text-white transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Next slide"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clipPath="url(#clip0_216_2533)">
                  <path d="M23.1193 11.3707C23.119 11.3705 23.1188 11.3702 23.1185 11.3699L18.4729 6.74669C18.1248 6.40035 17.5619 6.40164 17.2155 6.74971C16.8691 7.09774 16.8704 7.66066 17.2185 8.00705L20.3375 11.111H1.50871C1.01767 11.111 0.619629 11.509 0.619629 12.0001C0.619629 12.4911 1.01767 12.8892 1.50871 12.8892H20.3375L17.2185 15.9931C16.8705 16.3395 16.8691 16.9024 17.2155 17.2504C17.562 17.5986 18.1249 17.5998 18.4729 17.2535L23.1185 12.6303C23.1188 12.63 23.119 12.6297 23.1193 12.6294C23.4675 12.2819 23.4664 11.7171 23.1193 11.3707Z" className="fill-[#0089DC] group-hover:fill-white" />
                </g>
                <defs>
                  <clipPath id="clip0_216_2533">
                    <rect width="22.7604" height="22.7604" fill="white" transform="translate(0.619629 0.619751)" />
                  </clipPath>
                </defs>
              </svg>
            </button>
          </div>
        </div>

        {/* Slider Container - Mobile & Desktop */}
        <div className="overflow-x-auto scrollbar-hide -mx-4 px-4">
          <div
            className="flex gap-7 transition-transform duration-300 ease-in-out"
            style={{
              transform: `translateX(-${currentIndex * (269 + 28)}px)`,
              minWidth: `${businessCategories.length * (269 + 28)}px`
            }}
          >
            {businessCategories.map((category, index) => (
              <div key={index} className="flex-shrink-0 w-[269px]">
                <a href={category.url} className="block">
                  <div className="relative w-[269px] h-[370px] rounded-[18px] overflow-hidden hover:scale-105 transition-transform duration-300 cursor-pointer">
                    <img
                      src={category.image}
                      alt={category.alt}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-4 left-4 right-4 bg-white rounded-[14px] p-6 shadow-lg">
                      <h3 className="text-[#0089DC] font-poppins text-[20px] font-[700] leading-[130%] mb-[6px]">
                        {category.title}
                      </h3>
                      <p className="text-[#5C5C5C] font-poppins text-[14px] font-[600] leading-[140%]">
                        {category.description}
                      </p>
                    </div>
                  </div>
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
