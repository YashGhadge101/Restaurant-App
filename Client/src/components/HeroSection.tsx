import { lazy, Suspense, useState } from "react";
import { Input } from "./ui/input";
import { Clock3, Flame, Search } from "lucide-react";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
const Pizza3D = lazy(() => import("./Pizza3D"));

const HeroSection = () => {
  const [searchText, setSearchText] = useState<string>("");
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen overflow-hidden flex items-center justify-center px-6 md:px-20 py-10 bg-[radial-gradient(circle_at_78%_42%,rgba(249,115,22,0.28),transparent_34%),linear-gradient(135deg,#111827_0%,#0b1120_58%,#1c1008_100%)]">
      {/* Decorative blurred shapes */}
      <div className="absolute top-[-100px] left-[-100px] w-[400px] h-[400px] bg-orange-100 rounded-full filter blur-3xl opacity-30 animate-pulse z-0" />
      <div className="absolute right-[8%] top-[16%] h-72 w-72 rounded-full bg-orange-500/25 blur-3xl z-0" />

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

        {/* RIGHT: 3D Pizza */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2, ease: "easeOut" }}
          className="relative h-[420px] w-full md:h-[560px] md:w-[50%]"
        >
          <div className="absolute inset-x-10 bottom-8 h-16 rounded-[50%] bg-orange-500/25 blur-2xl" />
          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center text-orange-300">
                Loading 3D pizza...
              </div>
            }
          >
            <Pizza3D />
          </Suspense>
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-2 top-10 flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white shadow-xl backdrop-blur-md md:left-6"
          >
            <Flame className="h-4 w-4 text-orange-400" />
            Hot &amp; Fresh
          </motion.div>
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-12 right-2 flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white shadow-xl backdrop-blur-md md:right-6"
          >
            <Clock3 className="h-4 w-4 text-orange-400" />
            30 min delivery
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;