import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X } from 'lucide-react';
import api, { errMsg } from '../api/api.js';

const MAX_SECONDS = 90;
const MAX_MB = 100;

export default function Create() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [caption, setCaption] = useState('');
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const clear = () => {
    setFile(null);
    setPreview('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const pick = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setError('');
    if (f.size > MAX_MB * 1024 * 1024) {
      setError(`That file is over ${MAX_MB} MB. Choose a smaller one.`);
      return clear();
    }
    const url = URL.createObjectURL(f);
    if (f.type.startsWith('video/')) {
      const probe = document.createElement('video');
      probe.preload = 'metadata';
      probe.onloadedmetadata = () => {
        if (probe.duration > MAX_SECONDS) {
          setError(`Videos can be up to ${MAX_SECONDS} seconds. This one is ${Math.round(probe.duration)}s.`);
          URL.revokeObjectURL(url);
          clear();
        } else {
          setFile(f);
          setPreview(url);
        }
      };
            probe.onerror = () => {
        setFile(f);
        setPreview(url);
        setError("Couldn't check this video's length in your browser. You can still try posting it.");
      };
      probe.src = url;
      probe.src = url;
    } else {
      setFile(f);
      setPreview(url);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!file && !caption.trim()) return setError('Add a video, a photo or some text to post.');
    const data = new FormData();
    data.append('caption', caption);
    if (file) data.append('media', file);
    setBusy(true);
    setError('');
    try {
      await api.post('/posts', data, {
        onUploadProgress: (ev) => ev.total && setProgress(Math.round((ev.loaded / ev.total) * 100)),
      });
      navigate('/');
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  };

  const isVideo = file?.type.startsWith('video/');

  return (
    <div className="column">
      <h1 className="page-title">Create a post</h1>
      <form className="create" onSubmit={submit}>
        {preview ? (
          <div className="preview">
            {isVideo ? <video src={preview} controls playsInline /> : <img src={preview} alt="Preview" />}
            <button type="button" className="icon-btn preview-x" onClick={clear} aria-label="Remove file">
              <X size={18} />
            </button>
          </div>
        ) : (
          <label className="dropzone">
            <Upload size={32} />
            <strong>Choose a video or photo</strong>
            <span className="muted small">Videos up to {MAX_SECONDS} seconds · files up to {MAX_MB} MB</span>
            <input ref={inputRef} type="file" accept="video/*,image/*" onChange={pick} hidden />
          </label>
        )}

        <label>
          Caption
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={4}
            maxLength={2200}
            placeholder="Write something about this post"
          />
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}
        {busy && file && (
          <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div style={{ width: `${progress}%` }} />
          </div>
        )}
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? (file ? `Uploading ${progress}%` : 'Posting…') : 'Share post'}
        </button>
      </form>
    </div>
  );
}
