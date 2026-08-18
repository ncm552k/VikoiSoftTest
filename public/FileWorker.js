const ALLOWED_CHARS_PATTERN = /^[a-zA-Z., \t\r\n]*$/;

const WORD_PATTERN = /[a-zA-Z]+/g;

const MIN_DISTINCT_WORDS = 3;

self.onmessage = (workerEvent) => {
  const file = workerEvent.data;

  const reader = new FileReader();

  reader.onload = (readerEvent) => {
    const text = readerEvent.target.result;
    try {
      validateAllowedCharacters(text);

      const wordFrequency = countWordFrequency(text);

      validateMinimumDistinctWords(wordFrequency);

      const topWords = getTopWords(wordFrequency);

      self.postMessage({
        success: true,
        message:
          `Top 3 words in "${file.name}":\n` +
          topWords
            .map((entry, index) => {
              return `${index + 1}. ${entry.word} - ${entry.count} occurrence(s)`;
            })
            .join('\n'),
      });
    } catch (error) {
      self.postMessage({
        success: false,
        message: error.message,
      });
    }
  };

  reader.onerror = () => {
    self.postMessage({
      success: false,
      message: 'Failed to read the file.',
    });
  };

  reader.readAsText(file);
};

function validateAllowedCharacters(text) {
  if (!ALLOWED_CHARS_PATTERN.test(text)) {
    throw new Error(
      'The file contains invalid characters. Only letters, period (.), comma (,), and space are allowed.',
    );
  }
}

function countWordFrequency(text) {
  const matches = text.match(WORD_PATTERN) || [];
  const frequency = new Map();

  for (const raw of matches) {
    const word = raw.toLowerCase();
    frequency.set(word, (frequency.get(word) || 0) + 1);
  }

  return frequency;
}

function validateMinimumDistinctWords(frequency) {
  if (frequency.size < MIN_DISTINCT_WORDS) {
    throw new Error(
      `The file must contain at least ${MIN_DISTINCT_WORDS} distinct words.`,
    );
  }
}

function getTopWords(frequency) {
  let top1 = null;
  let top2 = null;
  let top3 = null;

  for (const [word, count] of frequency) {
    const entry = { word, count };

    if (!top1 || count > top1.count) {
      top3 = top2;
      top2 = top1;
      top1 = entry;
    } else if (!top2 || count > top2.count) {
      top3 = top2;
      top2 = entry;
    } else if (!top3 || count > top3.count) {
      top3 = entry;
    }
  }

  return [top1, top2, top3];
}
