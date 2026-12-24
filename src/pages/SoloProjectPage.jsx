import { useState } from 'react';
import { ImageList, ImageListItem, Box, Typography, Button, Modal } from '@mui/material';
import pic1 from '../assets/gif/gif1.gif';
import pic2 from '../assets/gallery/pic2.png';
import pic3 from '../assets/gallery/pic3.png';
import pic4 from '../assets/gallery/pic4.png';
import pic5 from '../assets/gallery/pic5.png';
import pic6 from '../assets/gallery/pic6.png';
import pic7 from '../assets/gallery/pic7.png';
import pic8 from '../assets/gallery/pic8.png';
import timel1 from '../assets/gallery/timeline/timel1.png';
import timel2 from '../assets/gallery/timeline/timel2.png';
import timel3 from '../assets/gallery/timeline/timel3.png';
import timel4 from '../assets/gallery/timeline/timel4.png';
import timel5 from '../assets/gallery/timeline/timel5.png';
import timel6 from '../assets/gallery/timeline/timel6.png';
import timel7 from '../assets/gallery/timeline/timel7.png';

const itemData = [
  { img: pic1, rows: 2, cols: 2 }, { img: pic2 }, { img: pic3 }, { img: pic4, cols: 2 },
  { img: pic5, cols: 2 }, { img: pic6, rows: 2, cols: 2 }, { img: pic7 }, { img: pic8 }
];

const timelineData = [
  { img: timel1, rows: 2, cols: 2 }, { img: timel2 }, { img: timel3 }, { img: timel4, cols: 2 },
  { img: timel5, cols: 2 }, { img: timel6, rows: 2, cols: 2 }, { img: timel7 }
];

const sectionBox = {
  mt: 2.5,
  p: { xs: '16px', sm: '20px', md: '28px 32px 48px' },
  borderRadius: '12px',
  color: 'var(--text)',
  background: 'linear-gradient(180deg, rgba(5, 20, 39, .1), rgba(5, 20, 39, .05))',
  border: '1px solid rgba(255, 21, 49, .15)',
  boxShadow: '0 18px 40px rgba(2,9,20,.45), inset 0 1px 1px rgba(255,255,255,.08)',
  boxSizing: 'border-box'
};

const navButtonStyle = (position) => ({
  position: 'absolute',
  [position]: 8,
  top: '50%',
  transform: 'translateY(-50%)',
  width: 32,
  height: 32,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'white',
  bgcolor: 'rgba(8, 25, 51, 0.8)',
  border: '1px solid rgba(255, 255, 255, 0.15)',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '16px',
  fontWeight: 'bold',
  zIndex: 10,
  transition: 'all 0.3s ease',
  '&:hover': {
    bgcolor: 'rgba(10, 44, 86, 0.9)',
    transform: 'translateY(-50%) scale(1.1)',
    borderColor: 'rgba(255, 255, 255, 0.3)'
  }
});

const learning = [
  'Creating a plugin to convert any Unreal Engine project to multiplayer',
  'Program multiplayer matchmaking in Unreal Engine',
  'Optimize network code by minimizing bandwidth and maximizing performance',
  'Lag compensation techniques including client-side prediction and server-side rewind',
  'Multiple weapons including pistols, SMGs, assault rifles, shotguns, sniper rifles, rocket launcher, grenade launchers, and throwing grenades',
  'Pickups including shields, health, speed buffs, jump buffs, and ammo pickups',
  'Crouching, aiming, jumping, strafing, reloading, and throwing, all in multiplayer',
  'Working HUD with health and shield bars, ammo count, score and defeats, and game timers',
  'Custom game modes, custom match states, and use of the core classes used in multiplayer',
  'Learn how the Game Mode, Game State, Player State, Player Controller, Pawn, Character, and Actor classes work in multiplayer',
  'Learn about the Unreal Engine Online Subsystem and use it to program multiplayer games using any online service such as Steam',
  'Display announcements including: Who eliminated who, who won the game, winning teams, countdown timers',
];

const GallerySection = ({ title, onClick, subtitle, items }) => (
  <Box className="reveal-on-scroll" sx={sectionBox}>
    <Typography variant="h4" sx={{ textAlign: 'center', color: 'var(--accent)', fontWeight: 1000, mb: 1, fontSize: { xs: '22px', sm: '26px', md: '32px' } }}>
      {title}
    </Typography>
    {subtitle && (
      <Typography variant="body1" sx={{ textAlign: 'center', fontStyle: 'italic', color: 'var(--muted)', mb: 3, fontSize: { xs: '13px', sm: '15px', md: '16px' } }}>
        {subtitle}
      </Typography>
    )}
    <ImageList sx={{ width: '100%', maxWidth: 1000, height: 500, m: '0 auto', overflow: 'hidden' }} variant="quilted" cols={4} rowHeight={121}>
      {items.map((item, i) => (
        <ImageListItem
          key={i}
          cols={item.cols || 1}
          rows={item.rows || 1}
          sx={{ cursor: 'pointer', overflow: 'hidden', '& img': { transition: 'transform 0.3s', '&:hover': { transform: 'scale(1.05)' } } }}
          onClick={() => onClick(item.img, items)}
        >
          <img src={item.img} alt={`Screenshot ${i + 1}`} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </ImageListItem>
      ))}
    </ImageList>
  </Box>
);

export default function SoloProjectPage({ onVideoPlay }) {
  const [openModal, setOpenModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentGallery, setCurrentGallery] = useState(itemData);
  const [videoStarted, setVideoStarted] = useState(false);

  const handleImageClick = (img, gallery) => {
    const index = gallery.findIndex(item => item.img === img);
    setCurrentIndex(index);
    setSelectedImage(img);
    setCurrentGallery(gallery);
    setOpenModal(true);
  };
  const handleNext = () => {
    const nextIndex = (currentIndex + 1) % currentGallery.length;
    setCurrentIndex(nextIndex);
    setSelectedImage(currentGallery[nextIndex].img);
  };
  const handlePrevious = () => {
    const prevIndex = (currentIndex - 1 + currentGallery.length) % currentGallery.length;
    setCurrentIndex(prevIndex);
    setSelectedImage(currentGallery[prevIndex].img);
  };
  const closeModal = () => {
    setOpenModal(false);
    setSelectedImage(null);
  };

  return (
    <Box className="page-switch solo-project-page" sx={{ maxWidth: 900, mx: 'auto', mt: { xs: 0, md: '8px' }, p: { xs: '8px', sm: '15px', md: '35px' }, boxSizing: 'border-box' }}>
      <Box className="reveal-on-scroll" sx={{ ...sectionBox, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography className="reveal-on-scroll" variant="h4" sx={{ textAlign: 'center', color: 'var(--accent)', fontWeight: 1000, mb: 2, fontSize: { xs: '24px', sm: '28px', md: '32px' } }}>TPS Multiplayer Game</Typography>
        <Typography className="reveal-on-scroll" sx={{ textAlign: 'center', textIndent: { xs: '0', md: '50px' }, lineHeight: 1.5, mb: 3, fontSize: { xs: '14px', sm: '16px', md: '18px' } }}>
          PC game development: multiplayer shooter in the powerful Unreal Engine 5 using C++. This project is my aspiring shooting game, which I am passionate about creating and joining game sessions using C++ programming and connecting many players across the internet. I am eager to bring my game ideas to life and dive into the gaming studio.
        </Typography>
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            aspectRatio: '16 / 9',
            overflow: 'hidden',
            borderRadius: '8px',
            bgcolor: '#000',
            flexShrink: 0,
          }}
        >
          {videoStarted ? (
            <Box
              component="iframe"
              src={`https://www.youtube.com/embed/D9VY5QiHim8?autoplay=1&loop=1&playlist=D9VY5QiHim8&playsinline=1&controls=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
              title="TPS Multiplayer Game video"
              allow="autoplay; encrypted-media; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              sx={{ position: 'absolute', inset: 0, display: 'block', width: '100%', height: '100%', border: 0 }}
            />
          ) : (
            <Box
              component="button"
              type="button"
              data-video-play
              onClick={() => {
                onVideoPlay?.();
                setVideoStarted(true);
              }}
              aria-label="Play TPS Multiplayer Game video"
              sx={{
                position: 'absolute',
                inset: 0,
                display: 'block',
                width: '100%',
                height: '100%',
                p: 0,
                overflow: 'hidden',
                border: 0,
                bgcolor: '#000',
                cursor: 'pointer',
                '&:hover .project-video-play': { transform: 'scale(1.08)' },
              }}
            >
            <Box
              component="img"
              src="https://img.youtube.com/vi/D9VY5QiHim8/maxresdefault.jpg"
              alt=""
              sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(0,0,0,.62), transparent 34%, transparent 65%, rgba(0,0,0,.28))',
              }}
            />
            <Box sx={{ position: 'absolute', top: 16, left: 18, color: '#fff', textAlign: 'left', textShadow: '0 1px 4px #000' }}>
              <Typography sx={{ fontWeight: 700, fontSize: { xs: '14px', sm: '18px' }, lineHeight: 1.2 }}>
                TPS Multiplayer Game
              </Typography>
              <Typography sx={{ fontSize: { xs: '12px', sm: '14px' } }}>Up to you</Typography>
            </Box>
            <Box
              aria-hidden="true"
              sx={{
                position: 'absolute',
                inset: 0,
                display: 'grid',
                placeItems: 'center',
                pointerEvents: 'none',
              }}
            >
              <Box
                className="project-video-play"
                component="span"
                sx={{
                  display: 'grid',
                  width: { xs: 64, sm: 80 },
                  height: { xs: 44, sm: 56 },
                  placeItems: 'center',
                  borderRadius: '12px',
                  bgcolor: '#f03',
                  transform: 'scale(1)',
                  transition: 'transform .15s ease',
                  '& svg': {
                    width: { xs: 24, sm: 30 },
                    height: { xs: 24, sm: 30 },
                    fill: '#fff',
                    transform: 'translateX(1px)',
                  },
                }}
              >
                <svg viewBox="0 0 24 24" focusable="false">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </Box>
            </Box>
            </Box>
          )}
        </Box>
        <Button className="reveal-on-scroll game-folder-link" href="https://drive.google.com/file/d/1to0H30yB0VhjtDtFM6HzPrJuCSdftnEu/view?usp=drive_link" target="_blank" rel="noopener noreferrer" sx={{ mt: 2, px: 2.5, py: 0.5, minHeight: 36, background: 'linear-gradient(135deg, #ff1531, #bc0019)', color: 'white', fontWeight: 'bold', borderRadius: '8px', textTransform: 'none', boxShadow: '0 6px 16px rgba(255, 21, 49, .25)', '&:hover': { background: 'linear-gradient(135deg, #ff1531, #bc0019)', transform: 'translateY(-2px)' } }}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" style={{ marginInlineEnd: 8, flexShrink: 0 }}>
            <path fill="#00ac47" d="M1 17 8.5 4h7L8 17l-3.5 6z" />
            <path fill="#ffba00" d="M8.5 4h7L23 17h-7z" />
            <path fill="#4285f4" d="M8 17h15l-3.5 6h-15z" />
          </svg>
          Download
        </Button>
      </Box>

      <Box className="reveal-on-scroll" sx={{ ...sectionBox, p: { xs: '16px', sm: '20px', md: '24px 28px' }, display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(260px, 1fr))' }, gap: { xs: 2, md: 4 }, textAlign: 'left' }}>
        <Box>
          <Typography className="reveal-on-scroll" variant="h6" sx={{ m: 0, mb: 1.5, fontSize: { xs: '18px', sm: '20px', md: '24px' }, fontWeight: 800, color: 'var(--accent)' }}>Goal:</Typography>
          <Box className="reveal-on-scroll" component="ul" sx={{ m: 0, pl: '1.5rem', lineHeight: 1.7, listStyle: 'disc', opacity: 0.95, fontSize: { xs: '14px', sm: '16px', md: '18px' } }}>
            <li>Build Third-Person Shooter with optimized multipliers for PC platforms. Creating and managing blueprints for game logic, programming C++ for core mechanics, designing animated characters and environments, and prepare game publication on Steam.</li>
          </Box>
        </Box>
        <Box>
          <Typography className="reveal-on-scroll" variant="h6" sx={{ m: 0, mb: 1.5, fontSize: { xs: '18px', sm: '20px', md: '24px' }, fontWeight: 800, color: 'var(--accent)' }}>Project Details</Typography>
          <Box className="reveal-on-scroll" component="ul" sx={{ m: 0, pl: '1.5rem', lineHeight: 1.7, listStyle: 'disc', opacity: 0.95, fontSize: { xs: '14px', sm: '16px', md: '18px' } }}>
            <li><Box component="span" sx={{ color: 'var(--accent)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '.02em' }}>Engine:</Box> Unreal Engine 5</li>
            <li><Box component="span" sx={{ color: 'var(--accent)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '.02em' }}>Language:</Box> C++ and Blueprints</li>
            <li><Box component="span" sx={{ color: 'var(--accent)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '.02em' }}>Duration:</Box> About 7 months</li>
            <li><Box component="span" sx={{ color: 'var(--accent)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '.02em' }}>Team Size:</Box> Solo project</li>
          </Box>
        </Box>
      </Box>

      <Box className="reveal-on-scroll" sx={sectionBox}>
        <Typography className="reveal-on-scroll" variant="h4" sx={{ textAlign: 'center', color: 'var(--accent)', fontWeight: 1000, mb: 1, fontSize: { xs: '22px', sm: '26px', md: '32px' } }}>
          Project Timeline
        </Typography>
        <Box className="reveal-on-scroll" sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 1, mb: 3 }}>
          {[
            ['Roadmap 1', 'https://github.com/users/thavon91/projects/1/views/1'],
            ['Roadmap 2', 'https://github.com/users/thavon91/projects/36'],
          ].map(([label, url]) => (
            <Button
              key={url}
              className="roadmap-link"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ px: 1, py: 0.1, background: 'linear-gradient(135deg, #ff1531, #bc0019)', color: 'white', fontWeight: 'bold', borderRadius: '6px', textTransform: 'none', fontSize: 'inherit', fontStyle: 'normal', minWidth: 'auto', boxShadow: '0 4px 12px rgba(255, 21, 49, .2)', '&:hover': { background: 'linear-gradient(135deg, #ff1531, #bc0019)' } }}
            >
              {label}
            </Button>
          ))}
        </Box>
        <ImageList sx={{ width: '100%', maxWidth: 1000, height: 500, m: '0 auto', overflow: 'hidden' }} variant="quilted" cols={4} rowHeight={121}>
          {timelineData.map((item, i) => (
            <ImageListItem
              key={i}
              cols={item.cols || 1}
              rows={item.rows || 1}
              sx={{ cursor: 'pointer', overflow: 'hidden', '& img': { transition: 'transform 0.3s', '&:hover': { transform: 'scale(1.05)' } } }}
              onClick={() => handleImageClick(item.img, timelineData)}
            >
              <img src={item.img} alt={`Timeline ${i + 1}`} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </ImageListItem>
          ))}
        </ImageList>
      </Box>

      <Box className="reveal-on-scroll" sx={sectionBox}>
        <Typography className="reveal-on-scroll" variant="h5" sx={{ m: 0, mb: 1.5, fontSize: { xs: '20px', sm: '24px', md: '28px' }, fontWeight: 800, color: 'var(--accent)', textAlign: 'center' }}>Assets Used: Free from Epic Games</Typography>
        <Box className="reveal-on-scroll" component="ul" sx={{ m: 0, pl: '1.2rem', lineHeight: 1.8, listStyle: 'disc', fontSize: { xs: '14px', sm: '16px', md: '18px' } }}>
          {['Unreal Learning Kit Games (Asset Project)', 'Military Weapons Silver (Asset Pack)', 'Shooter Game (Asset Sound)'].map((item, i) => <li key={i}>{item}</li>)}
        </Box>
      </Box>

      <GallerySection
        title="Project Screenshots"
        onClick={handleImageClick}
        subtitle="Click the images to get a better view!"
        items={itemData}
      />

      <Modal open={openModal} onClose={closeModal} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(2, 9, 20, 0.95)' }}>
        <Box sx={{ position: 'relative', maxWidth: '95vw', maxHeight: '95vh', outline: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Box onClick={closeModal} sx={{ position: 'absolute', top: 10, right: 10, width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', bgcolor: 'rgba(2, 9, 20, 0.7)', borderRadius: '50%', cursor: 'pointer', fontSize: '24px', fontWeight: 'bold', zIndex: 10, '&:hover': { bgcolor: 'rgba(2, 9, 20, 0.85)' } }}>✕</Box>
          <Box sx={{ position: 'absolute', top: 10, right: 60, padding: '4px 12px', color: 'white', bgcolor: 'rgba(2, 9, 20, 0.7)', borderRadius: '4px', fontSize: '14px', fontWeight: 'bold', zIndex: 10 }}>{currentIndex + 1}/{currentGallery.length}</Box>
          <Box onClick={handlePrevious} sx={navButtonStyle('left')}>❮</Box>
          {selectedImage && <img src={selectedImage} alt="Full view" style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain' }} />}
          <Box onClick={handleNext} sx={navButtonStyle('right')}>❯</Box>
        </Box>
      </Modal>

      <Box className="reveal-on-scroll" sx={sectionBox}>
        <Typography className="reveal-on-scroll" variant="h5" sx={{ m: 0, mb: 1.5, fontSize: { xs: '20px', sm: '24px', md: '28px' }, fontWeight: 800, color: 'var(--accent)', textAlign: 'center' }}>Learning:</Typography>
        <Box className="reveal-on-scroll" component="ol" sx={{ m: 0, pl: '1.2rem', lineHeight: 1.8, listStyle: 'decimal', fontSize: { xs: '14px', sm: '16px', md: '18px' } }}>
          {learning.map((item, i) => <li key={i}>{item}</li>)}
        </Box>
      </Box>
    </Box>
  );
}
