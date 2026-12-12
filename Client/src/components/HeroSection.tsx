import { useState, useEffect } from "react";
import { Input } from "./ui/input";
import { Search } from "lucide-react";
import { Button } from "./ui/button";
import Pizza1 from "@/assets/hero_pizza.png";
import Pizza2 from "../assets/360_F_574684775_Vw9D3VkXofqdoeWdPkI6ORTafqA6zhqg-removebg-preview.png";
import Pizza3 from "../assets/peri-peri-paneer-pizza-036-removebg-preview.png";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const HeroSection = () => {
  const [searchText, setSearchText] = useState<string>("");
  const navigate = useNavigate();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const images = [Pizza1, Pizza2, Pizza3];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 3000); // Change image every 3 seconds

    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <section className="relative min-h-screen overflow-hidden flex items-center justify-center px-6 md:px-20 py-10 bg-gray-900">
      {/* Decorative blurred shape */}
      <div className="absolute top-[-100px] left-[-100px] w-[400px] h-[400px] bg-orange-100 rounded-full filter blur-3xl opacity-40 animate-pulse z-0" />

      <div className="z-10 max-w-7xl w-full flex flex-col md:flex-row items-center justify-between gap-20">
        {/* LEFT: Text + Search */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-10 md:w-[50%]"
        >
          {/* Headline and Description */}
          <div className="flex flex-col gap-5">
            <motion.h1
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ 
                scale: 1, 
                opacity: 1,
                textShadow: "0 0 10px rgba(234, 88, 12, 0.7), 0 0 20px rgba(234, 88, 12, 0.5)"
              }}
              transition={{
                duration: 0.8,
                ease: "easeOut",
                opacity: { duration: 0.6 },
                textShadow: {
                  duration: 2,
                  repeat: Infinity,
                  repeatType: "reverse"
                }
              }}
              className="font-extrabold text-4xl md:text-6xl leading-tight text-orange-600"
            >
              Order Food Anytime & Anywhere
            </motion.h1>

            <motion.p
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ 
                scale: 1, 
                opacity: 1,
                textShadow: "0 0 8px rgba(255, 255, 255, 0.3)"
              }}
              transition={{
                delay: 0.3,
                duration: 0.7,
                ease: "easeOut",
                opacity: { duration: 0.5 },
                textShadow: {
                  duration: 2.5,
                  repeat: Infinity,
                  repeatType: "reverse"
                }
              }}
              className="text-gray-100 text-lg"
            >
              Craving something delicious? Your favorite meals are just a click
              away. Explore nearby restaurants and enjoy fast delivery.
            </motion.p>
          </div>

          {/* Search Bar */}
          <div className="relative flex items-center w-full bg-white shadow-xl rounded-full px-5 py-3">
            {/* Search Icon */}
            <Search className="text-gray-400 w-5 h-5 mr-3" />

            {/* Input Field */}
            <Input
              type="text"
              value={searchText}
              placeholder="Search restaurant by name, city & country"
              onChange={(e) => setSearchText(e.target.value)}
              className="flex-1 border-none focus:outline-none focus:ring-0 text-base text-gray-800 placeholder:text-gray-400 bg-transparent"
            />

            {/* Search Button */}
            <Button
              onClick={() => navigate(`/search/${searchText}`)}
              className="bg-orange-500 hover:bg-orange-600 text-black rounded-full px-6 py-2 text-sm font-semibold"
            >
              Search
            </Button>
          </div>
        </motion.div>

        {/* RIGHT: Hero Image - Updated for consistent sizing */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-full md:w-[50%] flex justify-center items-center h-[500px] relative"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentImageIndex}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="w-full h-full flex items-center justify-center"
            >
              <img
                src={images[currentImageIndex]}
                alt="Delicious Pizza"
                className="h-[400px] w-auto object-contain drop-shadow-2xl"
                style={{
                  maxWidth: "100%",
                  objectPosition: "center"
                }}
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;