import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import ledHeadlightsImg from '@/assets/LED-headlights.jpg'
import carbonFiberSpoilerImg from '@/assets/carbon-fiber-spoiler.jpg'
import racingSeatsImg from '@/assets/racing-seats.jpg'
import performanceExhaustImg from '@/assets/performance-exhaust.jpg'
import alloyWheels18Img from '@/assets/alloy-wheels-18.jpg'
import premiumSoundSystemImg from '@/assets/premium-sound-system.jpg'
import frontGrilleImg from '@/assets/front-grille.jpg'
import dashboardCameraImg from '@/assets/dashboard-camera.jpg'
import fogLightsImg from '@/assets/fog-lights.jpg'
import performanceAirFilterImg from '@/assets/performance-air-filter.jpg'
import chromeWheels20Img from '@/assets/chrome-wheels-20.jpg'
import subwooferImg from '@/assets/subwoofer.jpg'

export const useProductStore = defineStore('products', () => {
      const products = ref([
            { id: 1, name: 'LED Headlights', category: 'lighting', make: 'Universal', price: 12000, image: ledHeadlightsImg, rating: 4.5, reviews: 120, description: 'High-performance LED headlights for superior visibility.', features: ['Bright white light', 'Energy efficient', 'Easy installation'] },
            { id: 2, name: 'Carbon Fiber Spoiler', category: 'exterior', make: 'Universal', price: 29000, image: carbonFiberSpoilerImg, rating: 4.8, reviews: 85, description: 'Lightweight carbon fiber spoiler for aerodynamics and style.', features: ['Real carbon fiber', 'UV resistant', 'Aerodynamic design'] },
            { id: 3, name: 'Racing Seats', category: 'interior', make: 'Universal', price: 44000, image: racingSeatsImg, rating: 4.7, reviews: 95, description: 'Ergonomic racing seats for maximum comfort and support.', features: ['Reclining mechanism', 'Premium fabric', 'Side bolsters'] },
            { id: 4, name: 'Performance Exhaust', category: 'performance', make: 'Universal', price: 59000, image: performanceExhaustImg, rating: 4.9, reviews: 150, description: 'Stainless steel exhaust system for increased power and sound.', features: ['Increased horsepower', 'Deep tone', 'Durable construction'] },
            { id: 5, name: 'Alloy Wheels 18"', category: 'wheels', make: 'Universal', price: 79000, image: alloyWheels18Img, rating: 4.6, reviews: 110, description: 'Stylish 18-inch alloy wheels to upgrade your ride.', features: ['Lightweight alloy', 'Modern design', 'Fits most cars'] },
            { id: 6, name: 'Premium Sound System', category: 'audio', make: 'Universal', price: 89000, image: premiumSoundSystemImg, rating: 4.8, reviews: 88, description: 'Complete sound system for an immersive audio experience.', features: ['Clear highs', 'Deep bass', 'Bluetooth connectivity'] },
            { id: 7, name: 'Front Grille', category: 'exterior', make: 'Universal', price: 17000, image: frontGrilleImg, rating: 4.4, reviews: 72, description: 'Aggressive front grille to transform your vehicle\'s look.', features: ['ABS plastic', 'Mesh design', 'Direct fit'] },
            { id: 8, name: 'Dashboard Camera', category: 'interior', make: 'Universal', price: 14000, image: dashboardCameraImg, rating: 4.6, reviews: 200, description: 'Full HD dash cam to record your journeys.', features: ['1080p recording', 'Night vision', 'Loop recording'] },
            { id: 9, name: 'Fog Lights', category: 'lighting', make: 'Universal', price: 8000, image: fogLightsImg, rating: 4.3, reviews: 65, description: 'Bright fog lights for better visibility in poor weather.', features: ['Yellow lens', 'Waterproof', 'Universal mount'] },
            { id: 10, name: 'Performance Air Filter', category: 'performance', make: 'Universal', price: 7000, image: performanceAirFilterImg, rating: 4.5, reviews: 140, description: 'High-flow air filter for improved engine performance.', features: ['Washable', 'Reusable', 'Increases airflow'] },
            { id: 11, name: 'Chrome Wheels 20"', category: 'wheels', make: 'Universal', price: 99000, image: chromeWheels20Img, rating: 4.9, reviews: 92, description: 'Luxurious 20-inch chrome wheels for a standout look.', features: ['Triple chrome plating', 'Staggered fitment', 'Show quality'] },
            { id: 12, name: 'Subwoofer', category: 'audio', make: 'Universal', price: 24000, image: subwooferImg, rating: 4.7, reviews: 105, description: 'Powerful subwoofer for earth-shaking bass.', features: ['High excursion', 'Dual voice coil', 'Compact enclosure'] },
      ])

      const getProductById = (id) => {
            return products.value.find(p => p.id === Number(id))
      }

      return { products, getProductById }
})
