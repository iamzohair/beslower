import toast from 'react-hot-toast';

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`Copied ${text}`, { id: 'copy' });
    return true;
  } catch {
    toast(`Copy by hand: ${text}`, { id: 'copy' });
    return false;
  }
}
