exports.handler = async (event) => {
  const { documentId, bedrockSummary, bedrockClassification, textExtraction } = event;

  await new Promise(resolve => setTimeout(resolve, 800));
  console.log(`Storing analysis results for document ${documentId}`);

  return {
    ...event,
    analysisStorage: {
      documentId,
      storedAt: new Date().toISOString(),
      storageUri: `s3://thrubit-analysis/${documentId}/analysis.json`,
      summaryStored: !!bedrockSummary,
      classificationStored: !!bedrockClassification,
      wordCount: textExtraction?.wordCount,
      status: 'STORED'
    }
  };
};
