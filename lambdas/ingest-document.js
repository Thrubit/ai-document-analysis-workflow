exports.handler = async (event) => {
  const { documentId, documentType, source, submittedBy, metadata } = event;

  await new Promise(resolve => setTimeout(resolve, 1500));
  console.log(`Ingesting document ${documentId} — type: ${documentType}, source: ${source}`);

  const profiles = {
    PDF:  { maxSizeMB: 50, extractors: ['ocr', 'metadata', 'toc'] },
    DOCX: { maxSizeMB: 25, extractors: ['styles', 'comments', 'tracked_changes'] },
    TXT:  { maxSizeMB: 5,  extractors: ['encoding_detection', 'line_endings'] },
    HTML: { maxSizeMB: 10, extractors: ['dom_parse', 'link_extraction', 'image_refs'] },
    MD:   { maxSizeMB: 5,  extractors: ['frontmatter', 'code_blocks', 'links'] }
  };
  const profile = profiles[documentType] || { maxSizeMB: 10, extractors: ['generic'] };

  return {
    ...event,
    documentIngestion: {
      documentId,
      documentType,
      source,
      submittedBy,
      ingestedAt: new Date().toISOString(),
      sizeKB: Math.floor(Math.random() * profile.maxSizeMB * 300) + 10,
      storageUri: `s3://thrubit-documents/${documentId}/original`,
      extractorsApplied: profile.extractors,
      status: 'INGESTED'
    }
  };
};
