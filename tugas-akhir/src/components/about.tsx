"use client";
import { motion } from "framer-motion";
import { Icon } from "@iconify/react";

export default function AboutSection() {
  return (
    <section className="min-h-screen w-full mt-20 bg-white flex items-center justify-center py-24 px-6" id="about">
      <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center font-sans">
        {/* LEFT CONTENT */}
        <div className="space-y-6">
          <span className="inline-block bg-black/5 text-black px-4 py-1.5 rounded-full text-sm font-medium border border-black/10">
            Company About
          </span>

          <h1 className="text-4xl md:text-5xl text-black leading-tight">
            Komitmen Fuwerly terhadap <br /> Kesegaran & Kualitas
          </h1>

          <p className="text-black text-lg leading-relaxed">
            Fuwerly lahir dari keinginan sederhana: menghadirkan salad yang
            benar-benar segar, enak, dan dapat dinikmati setiap hari tanpa
            ribet.
          </p>

          {/* STATS BOX */}
          <div className="bg-white border border-black/10 rounded-2xl shadow-sm p-6 flex flex-col sm:flex-row gap-6">
            {/* ITEM */}
            <div className="flex-1 text-center">
              <div className="mx-auto w-12 h-12 bg-black/5 flex items-center justify-center rounded-xl mb-2">
                <Icon
                  icon="lucide:users"
                  className="text-black text-xl"
                />
              </div>
              <h3 className="text-2xl font-bold text-black">2</h3>
              <p className="text-black/70 text-sm">Team Members</p>
            </div>

            <div className="flex-1 text-center">
              <div className="mx-auto w-12 h-12 bg-black/5 flex items-center justify-center rounded-xl mb-2">
                <Icon
                  icon="lucide:shopping-cart"
                  className="text-black text-xl"
                />
              </div>
              <h3 className="text-2xl font-bold text-black">1k+</h3>
              <p className="text-black/70 text-sm">Pruduct Order</p>
            </div>

            <div className="flex-1 text-center">
              <div className="mx-auto w-12 h-12 bg-black/5 flex items-center justify-center rounded-xl mb-2">
                <Icon
                  icon="lucide:handshake"
                  className="text-black text-xl"
                />
              </div>
              <h3 className="text-2xl font-bold text-black">100+</h3>
              <p className="text-black/70 text-sm">Client</p>
            </div>
          </div>
        </div>

        {/* RIGHT IMAGE */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full"
        >
          <img
            src="/assets/images/about-image.png"
            alt="About Image"
            className="w-full rounded-3xl shadow-xl object-cover"
          />
        </motion.div>
      </div>
    </section>
  );
}
