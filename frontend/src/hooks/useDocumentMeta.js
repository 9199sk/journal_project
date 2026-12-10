import { useEffect } from 'react';

const upsertMetaTag = (name, content) => {
  if (!content) return null;
  let tag = document.querySelector(`meta[name="${name}"]`);
  const created = !tag;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    document.head.appendChild(tag);
  }
  const previousContent = tag.getAttribute('content');
  tag.setAttribute('content', content);
  return { tag, created, previousContent };
};

export const useDocumentMeta = ({ title, description, metaTags = [] }) => {
  const serializedTags = JSON.stringify(metaTags);

  useEffect(() => {
    const baseTitle = '[PLACEHOLDER] Academic Journal';
    document.title = title ? `${title} | ${baseTitle}` : baseTitle;

    const cleanups = [];
    if (description) {
      const descResult = upsertMetaTag('description', description);
      if (descResult) cleanups.push(descResult);
    }

    const parsedTags = JSON.parse(serializedTags);
    for (const item of parsedTags) {
      const res = upsertMetaTag(item.name, item.content);
      if (res) cleanups.push(res);
    }

    return () => {
      for (const entry of cleanups) {
        if (entry.created) {
          entry.tag.remove();
        } else if (entry.previousContent !== null) {
          entry.tag.setAttribute('content', entry.previousContent);
        }
      }
    };
  }, [title, description, serializedTags]);
};
