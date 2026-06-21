import { createRoot } from 'react-dom/client';
import { Camera, ChevronLeft, Grid3X3, Images, X } from 'lucide-react';
import './styles.css';
import { profile, stories, galleryPosts } from './data/profile';
import React, { useEffect, useMemo, useState } from 'react';

function getPostMedia(post) {
  return (post.media ?? post.images ?? [post.image]).map((item) => (
    typeof item === 'string' ? { src: item, type: item.match(/\.(mov|mp4|webm)$/i) ? 'video' : 'image' } : item
  ));
}

function MediaView({ item, alt, className }) {
  if (item.type === 'video') {
    return <video className={className} src={item.src} controls muted playsInline preload="metadata" />;
  }

  return <img className={className} src={item.src} alt={alt} />;
}

function getMediaItem(item) {
  return typeof item === 'string'
    ? { src: item, type: item.match(/\.(mov|mp4|webm)$/i) ? 'video' : 'image' }
    : item;
}

function StoryAvatar({ story, active, onClick }) {
  return (
    <button className="story-avatar" type="button" onClick={onClick} aria-label={`Abrir ${story.title}`}>
      <span className={active ? 'story-ring active' : 'story-ring'}>
        <img src={story.cover} alt="" />
      </span>
      <span>{story.title}</span>
    </button>
  );
}

function StoryViewer({ story, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentPhoto = story.photos[currentIndex];
  const currentMedia = getMediaItem(currentPhoto);
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === story.photos.length - 1;

  useEffect(() => {
    setCurrentIndex(0);
  }, [story.id]);

  function goBack() {
    if (!isFirst) setCurrentIndex((index) => index - 1);
  }

  function goForward() {
    if (isLast) {
      onClose();
      return;
    }
    setCurrentIndex((index) => index + 1);
  }

  return (
    <section className="story-viewer" aria-label="Visualizador de stories">
      <div className="story-top">
        <div className="story-progress" aria-hidden="true">
          {story.photos.map((photo, index) => (
            <span className={index <= currentIndex ? 'filled' : ''} key={photo.src} />
          ))}
        </div>
        <div className="story-header">
          <button className="icon-button" type="button" onClick={onClose} aria-label="Fechar stories">
            <ChevronLeft size={22} />
          </button>
          <img src={story.cover} alt="" />
          <div>
            <strong>{profile.name}</strong>
            <span>{story.title}</span>
          </div>
          <button className="icon-button close" type="button" onClick={onClose} aria-label="Fechar">
            <X size={21} />
          </button>
        </div>
      </div>

      <MediaView item={currentMedia} alt={currentPhoto.alt} className="story-image" />
      <button className="story-hit left" type="button" onClick={goBack} aria-label="Foto anterior" disabled={isFirst} />
      <button className="story-hit right" type="button" onClick={goForward} aria-label="Proxima foto" />
      <p className="story-caption">{currentPhoto.caption}</p>
    </section>
  );
}

function GalleryPost({ post, onOpen }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const postMedia = getPostMedia(post);
  const hasCarousel = postMedia.length > 1;
  const currentItem = postMedia[currentIndex];

  function goPrevious(event) {
    event.stopPropagation();
    setCurrentIndex((index) => (index === 0 ? postMedia.length - 1 : index - 1));
  }

  function goNext(event) {
    event.stopPropagation();
    setCurrentIndex((index) => (index === postMedia.length - 1 ? 0 : index + 1));
  }

  return (
    <article className="post-card">
      <div
        role="button"
        tabIndex={0}
        className="post-photo"
        onClick={() => onOpen({ ...post, startIndex: currentIndex })}
        onKeyDown={(event) => {
          if (event.key === 'Enter') onOpen({ ...post, startIndex: currentIndex });
        }}
        aria-label={`Abrir ${post.title}`}
      >
        <MediaView item={currentItem} alt={post.alt} />
        {hasCarousel ? (
          <>
            <span className="carousel-count">{currentIndex + 1}/{postMedia.length}</span>
            <span className="carousel-dots" aria-hidden="true">
              {postMedia.map((item, index) => (
                <span className={index === currentIndex ? 'active' : ''} key={item.src} />
              ))}
            </span>
            <span className="carousel-hit left" onClick={goPrevious} role="button" aria-label="Foto anterior" tabIndex={0} />
            <span className="carousel-hit right" onClick={goNext} role="button" aria-label="Proxima foto" tabIndex={0} />
          </>
        ) : null}
      </div>
      <div className="post-body">
        <h2>{post.title}</h2>
        <p>{post.caption}</p>
        <span>{post.place}</span>
      </div>
    </article>
  );
}

function PhotoModal({ post, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const postMedia = post ? getPostMedia(post) : [];
  const hasCarousel = postMedia.length > 1;

  useEffect(() => {
    setCurrentIndex(post?.startIndex ?? 0);
  }, [post]);

  if (!post) return null;

  function goPrevious() {
    setCurrentIndex((index) => (index === 0 ? postMedia.length - 1 : index - 1));
  }

  function goNext() {
    setCurrentIndex((index) => (index === postMedia.length - 1 ? 0 : index + 1));
  }

  return (
    <section className="photo-modal" aria-label="Foto ampliada">
      <div className="modal-sheet">
        <div className="modal-top">
          <button className="icon-button" type="button" onClick={onClose} aria-label="Voltar">
            <ChevronLeft size={22} />
          </button>
          <strong>{post.title}</strong>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Fechar">
            <X size={21} />
          </button>
        </div>
        <div className="modal-photo">
          <MediaView item={postMedia[currentIndex]} alt={post.alt} />
          {hasCarousel ? (
            <>
              <button className="modal-arrow left" type="button" onClick={goPrevious} aria-label="Foto anterior">
                <ChevronLeft size={24} />
              </button>
              <button className="modal-arrow right" type="button" onClick={goNext} aria-label="Proxima foto">
                <ChevronLeft size={24} />
              </button>
              <span className="carousel-count modal">{currentIndex + 1}/{postMedia.length}</span>
            </>
          ) : null}
        </div>
        <div className="modal-copy">
          <p>{post.caption}</p>
          <span>{post.place}</span>
        </div>
      </div>
    </section>
  );
}

function App() {
  const [activeStoryId, setActiveStoryId] = useState(null);
  const [activePost, setActivePost] = useState(null);
  const activeStory = useMemo(() => stories.find((story) => story.id === activeStoryId), [activeStoryId]);
  const totalPhotos = useMemo(
    () => galleryPosts.reduce((total, post) => total + getPostMedia(post).length, 0),
    []
  );

  return (
    <main className="app-shell">
      <header className="profile-header">
        <div className="profile-row">
          <img className="profile-photo" src={profile.avatar} alt={profile.name} />
          <div className="profile-meta">
            <h1>{profile.name}</h1>
            <p>{profile.bio}</p>
          </div>
        </div>
        <div className="profile-stats" aria-label="Resumo da galeria">
          <span>
            <strong>{totalPhotos}</strong>
            fotos
          </span>
          <span>
            <strong>{stories.length}</strong>
            stories
          </span>
          <span>
            <strong>0</strong>
            likes
          </span>
        </div>
      </header>

      <section className="stories-strip" aria-label="Stories">
        {stories.map((story) => (
          <StoryAvatar
            key={story.id}
            story={story}
            active={activeStoryId === story.id}
            onClick={() => setActiveStoryId(story.id)}
          />
        ))}
      </section>

      <nav className="tabs" aria-label="Visualizacoes">
        <button className="tab active" type="button">
          <Grid3X3 size={18} />
          Galeria
        </button>
        <button className="tab" type="button">
          <Images size={18} />
          Momentos
        </button>
      </nav>

      <section className="gallery-feed" aria-label="Galeria de fotos">
        {galleryPosts.map((post) => (
          <GalleryPost key={post.id} post={post} onOpen={setActivePost} />
        ))}
      </section>

      <footer className="bottom-bar">
        <Camera size={19} />
        <span>{profile.footer}</span>
      </footer>

      {activeStory ? <StoryViewer story={activeStory} onClose={() => setActiveStoryId(null)} /> : null}
      <PhotoModal post={activePost} onClose={() => setActivePost(null)} />
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
