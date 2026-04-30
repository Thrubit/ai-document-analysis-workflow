exports.handler = async (event) => {
  const { documentId, documentIngestion, analysisStorage } = event;

  await new Promise(resolve => setTimeout(resolve, 500));
  console.log(`Notifying analysis complete for document ${documentId}`);

  const channels = { EMAIL: 'smtp', SLACK: 'webhook', SNS: 'topic' };
  const channel = 'EMAIL';

  return {
    ...event,
    notification: {
      documentId,
      recipient: documentIngestion?.submittedBy || 'system',
      channel,
      transport: channels[channel],
      sentAt: new Date().toISOString(),
      message: `Analysis complete for document ${documentId}. Results stored at ${analysisStorage?.storageUri}.`,
      status: 'SENT'
    }
  };
};
