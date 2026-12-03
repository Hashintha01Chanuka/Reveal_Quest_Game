/**
 * The initial boilerplate in this file were generated
 * with the assistance of Large Language Models (Deepseek and Claude).
 * See the README.md for full references.
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import bgImage from "../assets/b.jpeg";
import { playSound } from '../services/audio';
import Modal from '../components/Modal'

const CategorySelect = () => {
  const [categories, setCategories] = useState([]);
  const [modalConfig, setModalConfig] = useState({ isOpen: false });
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isGuest = user.isGuest;

  const premiumCategories = ['Technology', 'Space', 'Science tool'];

  useEffect(() => {
    fetch('http://localhost:5000/api/categories')
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(err => console.error(err));
  }, []);

  const handleCategoryClick = (cat) => {
    playSound('click')

    if (isGuest && premiumCategories.includes(cat)) {
      setModalConfig({
        isOpen: true,
        title: "Login Required 🔒",
        message: `The ${cat} category is a premium feature. Please log in to unlock it!`,
        buttonText: "Go to Login",
        onAction: () => navigate('/')
      });
      return;
    }

    navigate('/game', {state: {category: cat}})
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative font-sans bg-contain bg-center bg-no-repeat bg-[#0f172a]" style={{ backgroundImage: `url(${bgImage})` }}>

      <div className="relative z-10 w-full max-w-[500px] bg-[#0b1b36] rounded-3xl ml-150 p-8 shadow-2xl border border-white/10 text-center">
        <h2 className="text-white text-3xl font-bold mb-2">Select a Category</h2>
        <p className="text-gray-400 text-sm mb-6">Choose your challenge for the next 5 rounds</p>

        <div className="grid grid-cols-2 gap-3">
          {categories.map((cat, index) => {
            const isLocked = isGuest && premiumCategories.includes(cat);
            
            return (
              <button
                key={index}
                onClick={() => handleCategoryClick(cat)}
                className={`py-4 rounded-xl font-bold transition-all border border-white/10 flex justify-center items-center gap-2
                  ${isLocked
                    ? 'bg-[#152c52]/50 text-gray-500 cursor-not-allowed'
                    : 'bg-[#152c52] text-white hover:bg-[#FFD93D] hover:text-[#0b1b36]'}`}
              >
                {cat} {isLocked && '🔒'}
              </button>
            )
          })}
        </div>

        <button onClick={() => navigate('/home')} className="mt-6 text-gray-400 text-sm hover:text-white">
          Back to Home
        </button>
      </div>

      <Modal isOpen={modalConfig.isOpen} title={modalConfig.title} buttonText={modalConfig.buttonText} onButtonClick={modalConfig.onAction} buttonColor="bg-[#FFD93D]">
        {modalConfig.message}
      </Modal>
    </div>
  );
};

export default CategorySelect;
