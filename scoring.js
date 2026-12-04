(function (root) {
  "use strict";

  const grid = Array.from({ length: 101 }, (_, index) => -5 + index * 0.1);
  const items = [
    { factor: "S", a: 0.9888569, b: [-1.7487575, -0.15098165, 1.3024317, 3.372252] },
    { factor: "P", a: 1.784819, b: [-1.2724978, -0.56694542, 0.2170276, 1.201444] },
    { factor: "S", a: 3.661726, b: [-1.3855430, -0.67070635, 0.2017695, 1.012136] },
    { factor: "S", a: 2.2111453, b: [-1.3483651, -0.53917003, 0.3779715, 1.335881] },
    { factor: "P", a: 1.355959, b: [-2.1709973, -0.85605733, 0.4603689, 2.471706] },
    { factor: "P", a: 2.259486, b: [-1.0312204, -0.21656498, 0.6765153, 1.625567] },
    { factor: "P", a: 2.074386, b: [-0.5989965, 0.08987411, 0.8150859, 1.763144] },
    { factor: "P", a: 2.741709, b: [-1.1427466, -0.15769981, 0.4915636, 1.391164] },
    { factor: "P", a: 3.288177, b: [-0.8748320, -0.25953949, 0.4205119, 1.116228] },
    { factor: "P", a: 3.332322, b: [-0.7157156, -0.20759414, 0.4270493, 1.187795] },
    { factor: "P", a: 1.566152, b: [-1.1485093, 0.22220078, 1.6878408, 2.905834] },
    { factor: "P", a: 1.713488, b: [-0.3315307, 0.57853801, 2.0387397, 3.177612] }
  ];

  function logistic(value) {
    if (value >= 0) {
      return 1 / (1 + Math.exp(-value));
    }
    const expValue = Math.exp(value);
    return expValue / (1 + expValue);
  }

  function standardNormalPercentile(score) {
    const absoluteScore = Math.abs(score);
    const t = 1 / (1 + 0.2316419 * absoluteScore);
    const density = Math.exp(-0.5 * absoluteScore * absoluteScore) / Math.sqrt(2 * Math.PI);
    const tail = density * t * (
      0.31938153 + t * (
        -0.356563782 + t * (
          1.781477937 + t * (
            -1.821255978 + t * 1.330274429
          )
        )
      )
    );
    return (score >= 0 ? 1 - tail : tail) * 100;
  }

  function responseProbabilities(item, theta) {
    let previous = 0;
    const probabilities = [];
    for (const threshold of item.b) {
      const cumulative = logistic(item.a * (threshold - theta));
      probabilities.push(Math.max(cumulative - previous, Number.MIN_VALUE));
      previous = cumulative;
    }
    probabilities.push(Math.max(1 - previous, Number.MIN_VALUE));
    return probabilities;
  }

  function factorScore(pattern, factor) {
    const likelihoods = items.map((item, index) =>
      grid.map((theta) => responseProbabilities(item, theta)[pattern[index] - 1])
    );

    let maxLogWeight = -Infinity;
    const logWeights = [];
    for (let p = 0; p < grid.length; p += 1) {
      for (let s = 0; s < grid.length; s += 1) {
        let logWeight = -0.5 * (grid[p] * grid[p] + grid[s] * grid[s]);
        for (let itemIndex = 0; itemIndex < items.length; itemIndex += 1) {
          const thetaIndex = items[itemIndex].factor === "P" ? p : s;
          logWeight += Math.log(likelihoods[itemIndex][thetaIndex]);
        }
        logWeights.push(logWeight);
        if (logWeight > maxLogWeight) {
          maxLogWeight = logWeight;
        }
      }
    }

    let weightSum = 0;
    let scoreSum = 0;
    let scoreSquaredSum = 0;
    let index = 0;
    for (let p = 0; p < grid.length; p += 1) {
      for (let s = 0; s < grid.length; s += 1) {
        const weight = Math.exp(logWeights[index] - maxLogWeight);
        const score = factor === "P" ? grid[p] : grid[s];
        weightSum += weight;
        scoreSum += weight * score;
        scoreSquaredSum += weight * score * score;
        index += 1;
      }
    }

    const mean = scoreSum / weightSum;
    return {
      score: mean,
      standardError: Math.sqrt(Math.max(0, scoreSquaredSum / weightSum - mean * mean))
    };
  }

  function classify(score, greenCutoff, redCutoff) {
    if (score > greenCutoff) {
      return "green";
    }
    if (score > redCutoff) {
      return "yellow";
    }
    return "red";
  }

  function score(pattern) {
    if (!Array.isArray(pattern) || pattern.length !== 12 ||
        pattern.some((value) => !Number.isInteger(value) || value < 1 || value > 5)) {
      throw new TypeError("Provide one response from 1 to 5 for each of the 12 items.");
    }

    const psychosocial = factorScore(pattern, "P");
    const physical = factorScore(pattern, "S");
    return {
      total: Math.round(((pattern.reduce((sum, value) => sum + value, 0) - 12) / 48) * 1000) / 10,
      psychosocial: {
        ...psychosocial,
        percentile: standardNormalPercentile(psychosocial.score),
        range: classify(psychosocial.score, -1, -2)
      },
      physical: {
        ...physical,
        percentile: standardNormalPercentile(physical.score),
        range: classify(physical.score, -0.5, -1)
      }
    };
  }

  root.CushingQoLScoring = { score };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { score };
  }
}(typeof globalThis === "undefined" ? this : globalThis));
