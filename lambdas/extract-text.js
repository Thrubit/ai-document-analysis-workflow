exports.handler = async (event) => {
  const { documentId, documentIngestion } = event;

  await new Promise(resolve => setTimeout(resolve, 2000));
  console.log(`Extracting text from document ${documentId} (${documentIngestion.documentType})`);

  const sampleTexts = [
    'Artificial intelligence is transforming the way organizations process and understand large volumes of unstructured data. Modern NLP techniques enable automated extraction of insights from documents at scale, reducing manual effort by up to 80% and improving accuracy across classification tasks.',
    'Quarterly financial results exceeded analyst expectations, driven by strong performance in cloud services and enterprise software divisions. Revenue grew 18% year-over-year to $4.2 billion. Operating margins improved to 24.1% as cost optimization initiatives took effect across all business units.',
    'The proposed merger between the two technology firms would create a combined entity with over 15,000 employees and operations across 42 countries. Regulatory approval is expected within six months pending review by antitrust authorities in the European Union and United States.',
    'Climate change mitigation strategies discussed at the recent summit emphasized the need for accelerated investment in renewable energy infrastructure. Participating nations committed to reducing carbon emissions by 45% before 2035 through a combination of policy reform and green technology adoption.'
  ];

  const extractedText = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];

  return {
    ...event,
    textExtraction: {
      documentId,
      extractedText,
      charCount: extractedText.length,
      wordCount: extractedText.split(/\s+/).length,
      paragraphCount: extractedText.split('\n\n').length,
      extractedAt: new Date().toISOString(),
      method: documentIngestion.documentType === 'PDF' ? 'TEXTRACT_SYNC' : 'DIRECT_PARSE',
      confidence: 0.97
    }
  };
};
