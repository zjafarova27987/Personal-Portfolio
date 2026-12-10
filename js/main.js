document.addEventListener('DOMContentLoaded', () => {
  if (typeof window.initializeNavigation === 'function') {
    window.initializeNavigation();
  }

  if (typeof window.initializeInteractions === 'function') {
    window.initializeInteractions();
  }

  const exploreButton = document.querySelector('[data-explore]');
  const mapSection = document.getElementById('interactive-map');
  const mapButtons = document.querySelectorAll('.world-island');
  const mapInfoTitle = document.getElementById('mapInfoTitle');
  const mapInfoText = document.getElementById('mapInfoText');
  const profileTrigger = document.querySelector('.map-avatar');
  const profileModal = document.getElementById('profileModal');
  const profileCloseButton = document.querySelector('.profile-close');
  const storyButton = document.querySelector('[data-story-target]');
  const celestialCard = document.querySelector('.constellation');
  const celestialPhrase = document.querySelector('.celestial-phrase');
  const celestialGroups = document.querySelectorAll('.celestial-sun-group, .celestial-moon-group');
  let isCelestialSequenceActive = false;
  let celestialMessageTimer = null;
  let celestialPhraseHideTimer = null;

  const hideCelestialCharacters = () => {
    celestialGroups.forEach((group) => {
      group.classList.add('is-hidden');
    });
  };

  const showCelestialCharacters = () => {
    celestialGroups.forEach((group) => {
      group.classList.remove('is-hidden');
    });
  };

  const setCelestialPhraseState = (state) => {
    if (!celestialPhrase) {
      return;
    }

    celestialPhrase.classList.remove('is-visible', 'is-hiding');

    if (state === 'visible') {
      celestialPhrase.classList.add('is-visible');
    }

    if (state === 'hiding') {
      celestialPhrase.classList.add('is-hiding');
    }
  };

  const finishCelestialMessageSequence = () => {
    if (celestialMessageTimer) {
      clearTimeout(celestialMessageTimer);
      celestialMessageTimer = null;
    }

    if (celestialPhraseHideTimer) {
      clearTimeout(celestialPhraseHideTimer);
      celestialPhraseHideTimer = null;
    }

    setCelestialPhraseState('hidden');
    showCelestialCharacters();
    isCelestialSequenceActive = false;
  };

  const triggerCelestialMessage = () => {
    if (isCelestialSequenceActive || !celestialCard || !celestialPhrase) {
      return;
    }

    isCelestialSequenceActive = true;
    hideCelestialCharacters();
    setCelestialPhraseState('visible');

    if (celestialMessageTimer) {
      clearTimeout(celestialMessageTimer);
      celestialMessageTimer = null;
    }

    if (celestialPhraseHideTimer) {
      clearTimeout(celestialPhraseHideTimer);
      celestialPhraseHideTimer = null;
    }

    celestialMessageTimer = setTimeout(() => {
      celestialMessageTimer = null;
      setCelestialPhraseState('hiding');

      celestialPhraseHideTimer = setTimeout(() => {
        finishCelestialMessageSequence();
      }, 800);
    }, 10000);
  };

  const logicVideoLauncher = document.getElementById('logicVideoLauncher');
  const rocketTrigger = document.getElementById('rocketTrigger');

  if (logicVideoLauncher && rocketTrigger) {
    const reduceMotionQuery = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    const rocketSequence = {
      flightDuration: reduceMotionQuery && reduceMotionQuery.matches ? 0 : 1800,
      revealDelay: reduceMotionQuery && reduceMotionQuery.matches ? 0 : 900,
      holdDuration: 10000,
      returnDuration: reduceMotionQuery && reduceMotionQuery.matches ? 0 : 1800,
      timers: [],
    };

    const clearRocketSequenceTimers = () => {
      rocketSequence.timers.forEach((timer) => {
        clearTimeout(timer);
      });
      rocketSequence.timers = [];
    };

    const resetRocketSequence = () => {
      clearRocketSequenceTimers();
      logicVideoLauncher.classList.remove('is-fired', 'is-link-visible', 'is-link-hiding', 'is-returning');
      rocketTrigger.disabled = false;
      rocketTrigger.setAttribute('aria-disabled', 'false');
      rocketTrigger.style.opacity = '';
    };

    const beginRocketSequence = () => {
      if (logicVideoLauncher.classList.contains('is-fired') || logicVideoLauncher.classList.contains('is-returning')) {
        return;
      }

      clearRocketSequenceTimers();
      logicVideoLauncher.classList.remove('is-link-visible', 'is-link-hiding', 'is-returning');
      logicVideoLauncher.classList.add('is-fired');
      rocketTrigger.disabled = true;
      rocketTrigger.setAttribute('aria-disabled', 'true');
      rocketTrigger.style.opacity = '';

      const revealTimer = setTimeout(() => {
        logicVideoLauncher.classList.add('is-link-visible');
      }, rocketSequence.revealDelay);

      const holdTimer = setTimeout(() => {
        logicVideoLauncher.classList.add('is-link-hiding');
        logicVideoLauncher.classList.add('is-returning');
      }, rocketSequence.revealDelay + rocketSequence.holdDuration);

      const returnTimer = setTimeout(() => {
        resetRocketSequence();
      }, rocketSequence.revealDelay + rocketSequence.holdDuration + rocketSequence.returnDuration);

      rocketSequence.timers = [revealTimer, holdTimer, returnTimer];
    };

    rocketTrigger.addEventListener('click', beginRocketSequence);

    if (reduceMotionQuery && reduceMotionQuery.matches) {
      rocketTrigger.style.opacity = '1';
    }

    window.addEventListener('beforeunload', clearRocketSequenceTimers);
  }

  const logicGame = document.getElementById('logicGame');
  const logicScoreDisplay = document.getElementById('logicScore');
  const logicLevelLabel = document.getElementById('logicLevelLabel');
  const logicProgressBar = document.getElementById('logicProgressBar');
  const logicFeedback = document.getElementById('logicFeedback');
  const logicFeedbackState = {
    message: '',
    type: '',
  };
  const logicStagePanels = document.querySelectorAll('.logic-stage');
  const logicDifficultyButtons = document.querySelectorAll('.logic-difficulty-btn');
  const logicStageButtons = document.querySelectorAll('.logic-stage-btn');
  const logicReplayBtn = document.getElementById('logicReplayBtn');

  const logicGameState = {
    difficulty: 'beginner',
    score: 0,
    stage: 1,
    stageProgress: 0,
    challengeIndex: 0,
    masterIndex: 0,
    solveAttempt: 0,
    masterAttempt: 0,
    currentChallenge: null,
    masterChallenge: null,
    solveSolved: false,
  };

  const gateTruthTable = {
    AND: (a, b) => a && b,
    OR: (a, b) => a || b,
    NOT: (a) => Number(!a),
  };

  const difficultySets = {
    beginner: {
      label: 'Beginner',
      solveChallenges: [
        { gate: 'AND', target: 1, prompt: 'Choose values to make the AND gate output 1.', inputs: [1, 1] },
        { gate: 'OR', target: 1, prompt: 'Choose values to make the OR gate output 1.', inputs: [0, 1] },
        { gate: 'NOT', target: 1, prompt: 'Choose values to make the NOT gate output 1.', inputs: [0] },
      ],
      masterChallenges: [
        { prompt: 'Calculate: (A AND B) OR C = 1', target: 1, values: [1, 1, 0], evaluate: (a, b, c) => (a && b) || c ? 1 : 0 },
        { prompt: 'Calculate: NOT (A OR B) = 1', target: 1, values: [0, 0, 0], evaluate: (a, b, c) => Number(!(a || b)) },
        { prompt: 'Calculate: (A OR NOT B) AND C = 1', target: 1, values: [1, 0, 1], evaluate: (a, b, c) => ((a || !b) && c) ? 1 : 0 },
      ],
    },
    intermediate: {
      label: 'Intermediate',
      solveChallenges: [
        { gate: 'AND', target: 0, prompt: 'Choose values to make the AND gate output 0.', inputs: [1, 0] },
        { gate: 'OR', target: 0, prompt: 'Choose values to make the OR gate output 0.', inputs: [0, 0] },
        { gate: 'NOT', target: 0, prompt: 'Choose values to make the NOT gate output 0.', inputs: [1] },
      ],
      masterChallenges: [
        { prompt: 'Calculate: (A AND NOT B) OR C = 1', target: 1, values: [1, 0, 1], evaluate: (a, b, c) => ((a && !b) || c) ? 1 : 0 },
        { prompt: 'Calculate: NOT (A AND B) OR C = 1', target: 1, values: [0, 0, 1], evaluate: (a, b, c) => Number(!(a && b) || c) },
        { prompt: 'Calculate: (A OR B) AND NOT C = 1', target: 1, values: [1, 0, 0], evaluate: (a, b, c) => ((a || b) && !c) ? 1 : 0 },
      ],
    },
    advanced: {
      label: 'Advanced',
      solveChallenges: [
        { gate: 'AND', target: 0, prompt: 'Choose values to make the AND gate output 0 while keeping one input high.', inputs: [1, 0] },
        { gate: 'OR', target: 1, prompt: 'Choose values to make the OR gate output 1 with the smallest possible input set.', inputs: [0, 1] },
        { gate: 'NOT', target: 1, prompt: 'Choose values to make the NOT gate output 1.', inputs: [0] },
      ],
      masterChallenges: [
        { prompt: 'Calculate: (NOT A AND B) OR (A AND NOT C) = 1', target: 1, values: [0, 1, 0], evaluate: (a, b, c) => ((!a && b) || (a && !c)) ? 1 : 0 },
        { prompt: 'Calculate: NOT ((A OR B) AND C) = 1', target: 1, values: [0, 1, 0], evaluate: (a, b, c) => Number(!((a || b) && c)) },
        { prompt: 'Calculate: (A AND NOT B) OR (NOT A AND C) = 1', target: 1, values: [0, 1, 1], evaluate: (a, b, c) => ((a && !b) || (!a && c)) ? 1 : 0 },
      ],
    },
  };

  const updateProgress = () => {
    if (!logicProgressBar) {
      return;
    }

    const pct = Math.max(0, Math.min(100, (logicGameState.stageProgress / 100) * 100));
    logicProgressBar.style.width = `${pct}%`;
  };

  const renderFeedback = () => {
    if (!logicFeedback) {
      return;
    }

    logicFeedback.textContent = logicFeedbackState.message;
    logicFeedback.classList.remove('is-visible', 'correct', 'incorrect');

    if (!logicFeedbackState.message) {
      return;
    }

    logicFeedback.classList.add('is-visible');

    if (logicFeedbackState.type === 'correct') {
      logicFeedback.classList.add('correct');
    }

    if (logicFeedbackState.type === 'incorrect') {
      logicFeedback.classList.add('incorrect');
    }
  };

  const clearFeedback = () => {
    logicFeedbackState.message = '';
    logicFeedbackState.type = '';
    renderFeedback();
  };

  const setFeedback = (message, type = '') => {
    logicFeedbackState.message = message || '';
    logicFeedbackState.type = type;
    renderFeedback();
  };

  const setStageVisibility = () => {
    logicStagePanels.forEach((panel, index) => {
      panel.classList.toggle('active', index + 1 === logicGameState.stage);
    });

    logicStageButtons.forEach((button) => {
      button.classList.toggle('active', Number(button.dataset.stage || 1) === logicGameState.stage);
    });

    if (logicLevelLabel) {
      logicLevelLabel.textContent = String(logicGameState.stage);
    }
  };

  const calculateGateOutput = (gate, a, b) => {
    if (gate === 'NOT') {
      return gateTruthTable.NOT(a);
    }

    return gateTruthTable[gate](a, b) ? 1 : 0;
  };

  const gateCards = document.querySelectorAll('.logic-gate-card');

  const applyGateState = (card, animate = false) => {
    const gate = card.dataset.gate;
    const aButton = card.querySelector('[data-input="a"].active');
    const bButton = card.querySelector('[data-input="b"].active');
    const valueA = Number((aButton ? aButton.dataset.value : '0') || '0');
    const valueB = gate === 'NOT' ? 0 : Number((bButton ? bButton.dataset.value : '0') || '0');
    const output = calculateGateOutput(gate, valueA, valueB);
    const outputNode = card.querySelector('[data-output]');
    const outputValueNode = card.querySelector('.logic-output-value');
    const wireA = card.querySelector('.wire-a');
    const wireB = card.querySelector('.wire-b');
    const inputNodes = card.querySelectorAll('.logic-input-node');

    if (outputNode) {
      outputNode.textContent = String(output);
    }

    if (outputValueNode) {
      outputValueNode.textContent = String(output);
    }

    card.classList.remove('is-output-on', 'is-output-off', 'circuit-flash');
    card.classList.add(output === 1 ? 'is-output-on' : 'is-output-off');

    if (animate) {
      card.offsetWidth;
      card.classList.add('circuit-flash');
    }

    inputNodes.forEach((node) => {
      const side = node.dataset.inputSide;
      const isOn = side === 'a' ? valueA === 1 : valueB === 1;
      node.classList.toggle('is-on', isOn);
      node.classList.toggle('is-off', !isOn);
    });

    if (wireA) {
      wireA.classList.toggle('is-active', valueA === 1);
      wireA.classList.toggle('is-muted', valueA !== 1);
    }

    if (wireB) {
      wireB.classList.toggle('is-active', valueB === 1);
      wireB.classList.toggle('is-muted', valueB !== 1);
    }
  };

  const initGateCards = () => {
    gateCards.forEach((card) => {
      card.querySelectorAll('.logic-toggle').forEach((button) => {
        button.addEventListener('click', () => {
          const input = button.dataset.input;
          const value = Number(button.dataset.value || 0);

          const sameGroup = card.querySelectorAll(`.logic-toggle[data-input="${input}"]`);
          sameGroup.forEach((toggle) => {
            const isActive = Number(toggle.dataset.value || 0) === value;
            toggle.classList.toggle('active', isActive);
          });

          gateCards.forEach((gateCard) => gateCard.classList.remove('circuit-flash'));
          applyGateState(card, true);
        });
      });
    });
  };

  const getCurrentSolveChallenge = () => {
    const challengeSet = difficultySets[logicGameState.difficulty].solveChallenges;
    return challengeSet[logicGameState.challengeIndex % challengeSet.length];
  };

  const getCurrentMasterChallenge = () => {
    const challengeSet = difficultySets[logicGameState.difficulty].masterChallenges;
    return challengeSet[logicGameState.masterIndex % challengeSet.length];
  };

  const getSolveInputValues = () => {
    const answerToggles = document.querySelectorAll('.logic-answer-toggle');
    const values = { 0: null, 1: null };

    answerToggles.forEach((toggle) => {
      const index = Number(toggle.dataset.inputIndex || 0);
      if (toggle.classList.contains('active')) {
        values[index] = Number(toggle.dataset.value || 0);
      }
    });

    return values;
  };

  const resetSolveSelections = () => {
    document.querySelectorAll('.logic-answer-toggle').forEach((toggle) => {
      toggle.classList.remove('active');
    });
  };

  const updateSolveCompletionState = () => {
    const nextChallengeButton = document.getElementById('logicNextChallenge');
    if (nextChallengeButton) {
      nextChallengeButton.disabled = !logicGameState.solveSolved;
      nextChallengeButton.setAttribute('aria-disabled', String(!logicGameState.solveSolved));
    }
  };

  const setSolveControls = (challenge) => {
    const controls = document.querySelectorAll('.logic-answer-toggle');

    controls.forEach((toggle) => {
      toggle.classList.remove('active');
    });

    const prompt = document.getElementById('logicChallengePrompt');
    if (prompt) {
      prompt.textContent = challenge.prompt;
    }

    logicGameState.solveAttempt = 0;
    logicGameState.solveSolved = false;
    clearFeedback();
    updateSolveCompletionState();
  };

  const resetMasterSelections = () => {
    document.querySelectorAll('.logic-master-toggle').forEach((toggle) => {
      toggle.classList.remove('active');
    });
  };

  const setMasterControls = (challenge) => {
    const controls = document.querySelectorAll('.logic-master-toggle');
    const prompt = document.getElementById('logicMasterPrompt');
    if (prompt) {
      prompt.textContent = challenge.prompt;
    }

    logicGameState.masterAttempt = 0;
    controls.forEach((toggle) => {
      toggle.classList.remove('active');
    });
    clearFeedback();
  };

  const checkSolveChallenge = () => {
    const challenge = getCurrentSolveChallenge();
    const values = getSolveInputValues();

    clearFeedback();

    if (values[0] === null || values[1] === null) {
      setFeedback('Choose both A and B before checking the answer.', 'incorrect');
      return;
    }

    logicGameState.solveAttempt += 1;

    let actual = 0;

    if (challenge.gate === 'NOT') {
      actual = gateTruthTable.NOT(values[0]);
    } else {
      actual = gateTruthTable[challenge.gate](values[0], values[1]) ? 1 : 0;
    }

    if (actual === challenge.target) {
      logicGameState.score += 10;
      if (logicScoreDisplay) {
        logicScoreDisplay.textContent = String(logicGameState.score);
      }
      setFeedback('Correct! Well done!', 'correct');
      logicGameState.solveSolved = true;
      logicGameState.challengeIndex += 1;
      logicGameState.stageProgress = Math.min(100, logicGameState.stageProgress + 15);
      updateProgress();
      updateSolveCompletionState();
    } else {
      const attemptMessage = `Attempt ${logicGameState.solveAttempt} — Incorrect answer. Try again!`;
      setFeedback(attemptMessage, 'incorrect');
      logicGameState.solveSolved = false;
      updateSolveCompletionState();
    }
  };

  const checkMasterChallenge = () => {
    const challenge = getCurrentMasterChallenge();
    const controls = document.querySelectorAll('.logic-master-toggle');
    const values = [0, 0, 0];

    clearFeedback();

    controls.forEach((toggle) => {
      const index = Number(toggle.dataset.inputIndex || 0);
      if (toggle.classList.contains('active')) {
        values[index] = Number(toggle.dataset.value || 0);
      }
    });

    logicGameState.masterAttempt += 1;
    const output = challenge.evaluate ? challenge.evaluate(values[0], values[1], values[2]) : 0;

    if (output === challenge.target) {
      logicGameState.score += 20;
      if (logicScoreDisplay) {
        logicScoreDisplay.textContent = String(logicGameState.score);
      }
      setFeedback('Correct! Well done!', 'correct');
      logicGameState.masterIndex += 1;
      logicGameState.stageProgress = Math.min(100, logicGameState.stageProgress + 20);
      updateProgress();
      if (logicGameState.masterIndex >= difficultySets[logicGameState.difficulty].masterChallenges.length) {
        setFeedback('Circuit Master complete! You finished the challenge set.', 'correct');
        logicGameState.stage = 3;
        setStageVisibility();
      } else {
        setTimeout(() => {
          setMasterControls(getCurrentMasterChallenge());
          setFeedback('', '');
        }, 500);
      }
    } else {
      const attemptMessage = `Attempt ${logicGameState.masterAttempt} — Incorrect answer. Try again!`;
      setFeedback(attemptMessage, 'incorrect');
    }
  };

  const resetGame = () => {
    logicGameState.score = 0;
    logicGameState.stage = 1;
    logicGameState.challengeIndex = 0;
    logicGameState.masterIndex = 0;
    logicGameState.solveAttempt = 0;
    logicGameState.masterAttempt = 0;
    logicGameState.stageProgress = 0;
    logicGameState.solveSolved = false;
    updateProgress();
    setStageVisibility();
    if (logicScoreDisplay) {
      logicScoreDisplay.textContent = '0';
    }

    const beginnerChallenge = difficultySets[logicGameState.difficulty].solveChallenges[0];
    resetSolveSelections();
    resetMasterSelections();
    setSolveControls(beginnerChallenge);
    setMasterControls(difficultySets[logicGameState.difficulty].masterChallenges[0]);
    setFeedback('', '');
    updateSolveCompletionState();
  };

  if (logicGame && logicScoreDisplay && logicLevelLabel) {
    logicDifficultyButtons.forEach((button) => {
      button.addEventListener('click', () => {
        logicDifficultyButtons.forEach((entry) => entry.classList.toggle('active', entry === button));
        logicGameState.difficulty = button.dataset.difficulty;
        resetGame();
      });
    });

    logicStageButtons.forEach((button) => {
      button.addEventListener('click', () => {
        clearFeedback();
        logicGameState.stage = Number(button.dataset.stage || 1);
        setStageVisibility();
      });
    });

    const solveButtons = document.querySelectorAll('.logic-answer-toggle');
    solveButtons.forEach((button) => {
      button.addEventListener('click', () => {
        clearFeedback();
        logicGameState.solveSolved = false;
        updateSolveCompletionState();

        const index = Number(button.dataset.inputIndex || 0);
        const value = Number(button.dataset.value || 0);
        const related = document.querySelectorAll(`.logic-answer-toggle[data-input-index="${index}"]`);
        related.forEach((toggle) => {
          toggle.classList.toggle('active', Number(toggle.dataset.value || 0) === value);
        });
      });
    });

    const masterButtons = document.querySelectorAll('.logic-master-toggle');
    masterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        clearFeedback();
        const index = Number(button.dataset.inputIndex || 0);
        const value = Number(button.dataset.value || 0);
        const related = document.querySelectorAll(`.logic-master-toggle[data-input-index="${index}"]`);
        related.forEach((toggle) => {
          toggle.classList.toggle('active', Number(toggle.dataset.value || 0) === value);
        });
      });
    });

    const masterNext = document.getElementById('logicMasterNext');
    if (masterNext) {
      masterNext.disabled = false;
    }

    const logicCheckAnswer = document.getElementById('logicCheckAnswer');
    if (logicCheckAnswer) {
      logicCheckAnswer.addEventListener('click', checkSolveChallenge);
    }

    const logicNextChallenge = document.getElementById('logicNextChallenge');
    if (logicNextChallenge) {
      logicNextChallenge.addEventListener('click', () => {
        if (!logicGameState.solveSolved) {
          return;
        }

        const nextChallenge = getCurrentSolveChallenge();
        logicGameState.solveAttempt = 0;
        setSolveControls(nextChallenge);
        setFeedback('Challenge updated. Keep going!', 'correct');
        updateSolveCompletionState();
      });
    }

    const logicCheckMaster = document.getElementById('logicCheckMaster');
    if (logicCheckMaster) {
      logicCheckMaster.addEventListener('click', checkMasterChallenge);
    }

    const logicMasterNext = document.getElementById('logicMasterNext');
    if (logicMasterNext) {
      logicMasterNext.addEventListener('click', () => {
        const nextChallenge = getCurrentMasterChallenge();
        logicGameState.masterAttempt = 0;
        setMasterControls(nextChallenge);
        setFeedback('Next circuit loaded.', 'correct');
      });
    }

    if (logicReplayBtn) {
      logicReplayBtn.addEventListener('click', resetGame);
    }

    initGateCards();
    gateCards.forEach((card) => applyGateState(card));
    setStageVisibility();
    const firstSolveChallenge = getCurrentSolveChallenge();
    resetSolveSelections();
    resetMasterSelections();
    setSolveControls(firstSolveChallenge);
    setMasterControls(getCurrentMasterChallenge());
    updateProgress();
    updateSolveCompletionState();
  }

  const openProfileModal = () => {
    if (!profileModal) {
      return;
    }

    profileModal.hidden = false;
    requestAnimationFrame(() => {
      profileModal.classList.add('is-open');
    });
  };

  const closeProfileModal = () => {
    if (!profileModal) {
      return;
    }

    profileModal.classList.remove('is-open');
    setTimeout(() => {
      profileModal.hidden = true;
    }, 180);
  };

  const setActiveIsland = (targetButton) => {
    mapButtons.forEach((button) => {
      const isActive = button === targetButton;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });

    if (targetButton && mapInfoTitle && mapInfoText) {
      mapInfoTitle.textContent = targetButton.dataset.title || 'WORLD MAP';
      mapInfoText.textContent = targetButton.dataset.description || 'Explore the digital universe.';
    }
  };

  mapButtons.forEach((button) => {
    button.setAttribute('aria-pressed', button.classList.contains('active') ? 'true' : 'false');

    button.addEventListener('mouseenter', () => setActiveIsland(button));
    button.addEventListener('focus', () => setActiveIsland(button));
    button.addEventListener('click', () => {
      setActiveIsland(button);

      const targetId = button.dataset.target;
      const targetSection = targetId ? document.getElementById(targetId) : null;

      if (targetSection) {
        targetSection.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    });
  });

  if (profileTrigger) {
    profileTrigger.addEventListener('click', openProfileModal);
    profileTrigger.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openProfileModal();
      }
    });
  }

  if (profileCloseButton) {
    profileCloseButton.addEventListener('click', closeProfileModal);
  }

  if (profileModal) {
    profileModal.addEventListener('click', (event) => {
      if (event.target && event.target.matches('[data-close-profile]')) {
        closeProfileModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !profileModal.hidden) {
        closeProfileModal();
      }
    });
  }

  if (storyButton) {
    storyButton.addEventListener('click', () => {
      closeProfileModal();

      const storySection = document.getElementById('about');
      if (storySection) {
        storySection.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    });
  }

  const storyTabs = document.querySelectorAll('.story-tab');
  const storyPanels = document.querySelectorAll('.story-panel');

  storyTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.dataset.storyTarget;
      if (!targetId) {
        return;
      }

      storyTabs.forEach((button) => {
        const isActive = button === tab;
        button.classList.toggle('active', isActive);
        button.setAttribute('aria-selected', String(isActive));
      });

      storyPanels.forEach((panel) => {
        const isActive = panel.id === targetId;
        panel.classList.toggle('active', isActive);
        panel.hidden = !isActive;
      });
    });
  });

  const skillDetails = {
    excel: {
      title: 'Excel',
      text: 'Academic experience with spreadsheet functions, formulas, data organization, and working with Excel.',
    },
    algorithms: {
      title: 'Algorithms',
      text: 'An introduction to algorithmic thinking, logical problem-solving, and understanding step-by-step solutions.',
    },
    html: {
      title: 'HTML',
      text: 'My first introduction to web development. I am currently exploring HTML and learning how websites are structured.',
    },
  };

  const skillNodes = document.querySelectorAll('.skill-node');
  const skillInfoTitle = document.getElementById('skillInfoTitle');
  const skillInfoText = document.getElementById('skillInfoText');
  const skillInfoPanel = document.querySelector('.skill-info-panel');
  const skillCenter = document.querySelector('.skill-center');

  const setSelectedSkill = (skillKey) => {
    if (!skillDetails[skillKey]) {
      return;
    }

    skillNodes.forEach((node) => {
      const isSelected = node.dataset.skill === skillKey;
      node.classList.toggle('is-selected', isSelected);
      node.setAttribute('aria-pressed', String(isSelected));
    });

    if (skillInfoPanel) {
      skillInfoPanel.classList.remove('is-updating');
      void skillInfoPanel.offsetWidth;
      skillInfoPanel.classList.add('is-updating');
      window.setTimeout(() => {
        skillInfoPanel.classList.remove('is-updating');
      }, 220);
    }

    if (skillCenter) {
      skillCenter.classList.remove('is-reacting');
      void skillCenter.offsetWidth;
      skillCenter.classList.add('is-reacting');
      window.setTimeout(() => {
        skillCenter.classList.remove('is-reacting');
      }, 420);
    }

    if (skillInfoTitle) {
      skillInfoTitle.textContent = skillDetails[skillKey].title;
    }

    if (skillInfoText) {
      skillInfoText.textContent = skillDetails[skillKey].text;
    }
  };

  skillNodes.forEach((node) => {
    node.addEventListener('click', () => {
      setSelectedSkill(node.dataset.skill);
    });
  });

  if (skillNodes.length) {
    setSelectedSkill('excel');
  }

  const dreamIntroScreen = document.getElementById('dreamIntroScreen');
  const dreamLevelSelect = document.getElementById('dreamLevelSelect');
  const dreamLevelGrid = document.getElementById('dreamLevelGrid');
  const dreamCompletionScreen = document.getElementById('dreamCompletionScreen');
  const dreamCompletionMessage = document.getElementById('dreamCompletionMessage');
  const dreamTransitionOverlay = document.getElementById('dreamTransitionOverlay');
  const dreamPlayButton = document.getElementById('dreamPlayButton');
  const dreamRestartButton = document.getElementById('dreamRestartButton');
  const dreamWorld = document.getElementById('dreamWorld');
  const dreamPlayer = document.getElementById('dreamPlayer');
  const dreamFragmentCounter = document.getElementById('dreamFragmentCounter');
  const dreamControlButtons = Array.from(document.querySelectorAll('.dream-control-button'));
  let dreamPortal = null;

  if (dreamPlayer && dreamWorld && dreamIntroScreen) {
    const world = {
      width: 1000,
      height: 360,
    };

    const player = {
      x: 30,
      y: 260,
      width: 24,
      height: 24,
      vx: 0,
      vy: 0,
      speed: 3.3,
      jumpStrength: 12,
      onGround: false,
    };

    const dreamState = {
      playing: false,
      won: false,
      keys: {
        left: false,
        right: false,
        jump: false,
      },
      collected: new Set(),
      currentLevelIndex: 0,
      currentLevel: null,
      fragments: [],
      platforms: [],
      obstacles: [],
      lastFrame: 0,
      pendingAction: 'select',
      transitionTimer: null,
    };

    const DREAM_LEVELS = [
      {
        name: 'The Beginning',
        start: { x: 30, y: 260 },
        fragments: [
          { id: 'imagination', left: 300, top: 250 },
          { id: 'creativity', left: 525, top: 206 },
          { id: 'code', left: 735, top: 166 },
        ],
        platforms: [
          { type: 'ground', left: 0, top: 320, width: 230, height: 40 },
          { type: 'platform', left: 260, top: 286, width: 150, height: 18 },
          { type: 'platform', left: 465, top: 246, width: 170, height: 18 },
          { type: 'platform', left: 690, top: 210, width: 140, height: 18 },
          { type: 'ground', left: 835, top: 320, width: 165, height: 40 },
        ],
        obstacles: [
          { left: 330, top: 296, width: 22, height: 22, moving: true, minX: 300, maxX: 390, speed: 0.8 },
          { left: 545, top: 186, width: 18, height: 18, moving: true, minX: 510, maxX: 610, speed: 0.9 },
        ],
        portal: { left: 870, top: 246 },
      },
      {
        name: 'Beyond the Familiar',
        start: { x: 30, y: 260 },
        fragments: [
          { id: 'imagination', left: 225, top: 250 },
          { id: 'creativity', left: 430, top: 204 },
          { id: 'code', left: 680, top: 162 },
        ],
        platforms: [
          { type: 'ground', left: 0, top: 320, width: 180, height: 40 },
          { type: 'platform', left: 190, top: 286, width: 120, height: 18 },
          { type: 'platform', left: 390, top: 248, width: 150, height: 18 },
          { type: 'platform', left: 600, top: 220, width: 140, height: 18 },
          { type: 'platform', left: 790, top: 198, width: 110, height: 18 },
          { type: 'ground', left: 860, top: 320, width: 140, height: 40 },
        ],
        obstacles: [
          { left: 300, top: 296, width: 22, height: 22, moving: true, minX: 250, maxX: 350, speed: 0.85 },
          { left: 480, top: 210, width: 18, height: 18, moving: true, minX: 450, maxX: 560, speed: 0.95 },
          { left: 670, top: 200, width: 18, height: 18, moving: true, minX: 630, maxX: 740, speed: 1.05 },
        ],
        portal: { left: 905, top: 132 },
      },
      {
        name: 'The Dream Within Reach',
        start: { x: 30, y: 260 },
        fragments: [
          { id: 'imagination', left: 200, top: 248 },
          { id: 'creativity', left: 430, top: 196 },
          { id: 'code', left: 710, top: 146 },
        ],
        platforms: [
          { type: 'ground', left: 0, top: 320, width: 150, height: 40 },
          { type: 'platform', left: 160, top: 290, width: 110, height: 18 },
          { type: 'platform', left: 330, top: 258, width: 140, height: 18 },
          { type: 'platform', left: 530, top: 222, width: 130, height: 18 },
          { type: 'platform', left: 711, top: 182, width: 120, height: 18 },
          { type: 'ground', left: 850, top: 320, width: 150, height: 40 },
        ],
        obstacles: [
          { left: 260, top: 296, width: 22, height: 22, moving: true, minX: 220, maxX: 320, speed: 0.9 },
          { left: 470, top: 210, width: 18, height: 18, moving: true, minX: 430, maxX: 520, speed: 1.1 },
          { left: 660, top: 168, width: 18, height: 18, moving: true, minX: 620, maxX: 720, speed: 1.15 },
        ],
        portal: { left: 895, top: 246 },
      },
      {
        name: 'Building the Dream',
        start: { x: 30, y: 260 },
        fragments: [
          { id: 'imagination', left: 180, top: 250 },
          { id: 'creativity', left: 420, top: 210 },
          { id: 'code', left: 755, top: 145 },
        ],
        platforms: [
          { type: 'ground', left: 0, top: 320, width: 160, height: 40 },
          { type: 'platform', left: 150, top: 286, width: 110, height: 18 },
          { type: 'platform', left: 340, top: 250, width: 140, height: 18 },
          { type: 'platform', left: 560, top: 210, width: 130, height: 18 },
          { type: 'platform', left: 720, top: 182, width: 120, height: 18 },
          { type: 'ground', left: 860, top: 320, width: 140, height: 40 },
        ],
        obstacles: [
          { left: 300, top: 296, width: 22, height: 22 },
          { left: 510, top: 118, width: 20, height: 20, moving: true, minX: 500, maxX: 590, speed: 1.1 },
          { left: 660, top: 170, width: 18, height: 18, moving: true, minX: 645, maxX: 705, speed: 1.1 },
        ],
        portal: { left: 892, top: 246 },
      },
      {
        name: 'The Digital Universe',
        start: { x: 30, y: 260 },
        fragments: [
          { id: 'imagination', left: 200, top: 250 },
          { id: 'creativity', left: 430, top: 200 },
          { id: 'code', left: 745, top: 140 },
        ],
        platforms: [
          { type: 'ground', left: 0, top: 320, width: 150, height: 40 },
          { type: 'platform', left: 160, top: 285, width: 100, height: 18 },
          { type: 'platform', left: 330, top: 250, width: 120, height: 18 },
          { type: 'platform', left: 500, top: 210, width: 120, height: 18 },
          { type: 'platform', left: 680, top: 180, width: 130, height: 18 },
          { type: 'ground', left: 850, top: 320, width: 150, height: 40 },
        ],
        obstacles: [
          { left: 290, top: 296, width: 22, height: 22 },
          { left: 450, top: 196, width: 18, height: 18, moving: true, minX: 430, maxX: 560, speed: 1.2 },
          { left: 620, top: 168, width: 18, height: 18, moving: true, minX: 610, maxX: 700, speed: 1.2 },
        ],
        portal: { left: 895, top: 246 },
      },
    ];

    const STORAGE_KEY = 'dream-pixel-progress-v1';
    const progress = {
      unlocked: 1,
      completed: [],
    };

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"unlocked":1,"completed":[]}');
      if (saved && Number.isFinite(saved.unlocked)) {
        progress.unlocked = Math.max(1, Math.min(DREAM_LEVELS.length, Number(saved.unlocked)));
      }
      if (Array.isArray(saved.completed)) {
        progress.completed = saved.completed.filter((value) => Number.isInteger(value) && value >= 0 && value < DREAM_LEVELS.length);
      }
    } catch (error) {
      progress.unlocked = 1;
      progress.completed = [];
    }

    function persistProgress() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      } catch (error) {
        // Ignore storage errors in private browsing or restricted contexts.
      }
    }

    function getLevelStatus(index) {
      if (progress.completed.includes(index)) {
        return 'completed';
      }
      if (index < progress.unlocked) {
        return 'unlocked';
      }
      return 'locked';
    }

    function renderLevelButtons() {
      if (!dreamLevelGrid) {
        return;
      }

      dreamLevelGrid.innerHTML = '';
      DREAM_LEVELS.forEach((level, index) => {
        const button = document.createElement('button');
        const status = getLevelStatus(index);
        button.type = 'button';
        button.className = `dream-level-button is-${status}`;
        button.disabled = status === 'locked';
        button.innerHTML = `
          <strong>${index + 1}</strong>
          <span>${level.name}</span>
          <span class="dream-level-status">${status === 'completed' ? 'Cleared' : status === 'unlocked' ? 'Ready' : 'Locked'}</span>
        `;

        if (status !== 'locked') {
          button.addEventListener('click', () => {
            startLevel(index);
          });
        }

        dreamLevelGrid.appendChild(button);
      });
    }

    function clearDynamicElements() {
      const items = dreamWorld.querySelectorAll('.dream-dynamic');
      items.forEach((element) => element.remove());
    }

    function updateFragmentCounter() {
      const total = dreamState.currentLevel ? dreamState.currentLevel.fragments.length : 0;
      if (dreamFragmentCounter) {
        dreamFragmentCounter.textContent = `${dreamState.collected.size}/${total}`;
      }
    }

    function resetPlayerPosition() {
      const level = dreamState.currentLevel || DREAM_LEVELS[0];
      player.x = level.start.x;
      player.y = level.start.y;
      player.vx = 0;
      player.vy = 0;
      player.onGround = false;
      dreamPlayer.style.left = `${player.x}px`;
      dreamPlayer.style.top = `${player.y}px`;
    }

    function setPortalState() {
      if (!dreamPortal) {
        return;
      }

      if (dreamState.collected.size >= dreamState.currentLevel.fragments.length) {
        dreamPortal.classList.add('is-active');
      } else {
        dreamPortal.classList.remove('is-active');
      }
    }

    function rectsIntersect(a, b) {
      return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
      );
    }

    function buildLevel(index) {
      const level = DREAM_LEVELS[index];
      dreamState.currentLevelIndex = index;
      dreamState.currentLevel = level;
      dreamState.collected.clear();
      dreamState.fragments = [];
      dreamState.platforms = [];
      dreamState.obstacles = [];
      clearDynamicElements();

      level.platforms.forEach((platform) => {
        const node = document.createElement('div');
        node.className = 'dream-platform dream-dynamic';
        node.dataset.type = platform.type;
        node.style.left = `${platform.left}px`;
        node.style.top = `${platform.top}px`;
        node.style.width = `${platform.width}px`;
        node.style.height = `${platform.height}px`;
        dreamWorld.appendChild(node);
        dreamState.platforms.push(node);
      });

      level.obstacles.forEach((obstacle, obstacleIndex) => {
        const isMoving = Boolean(obstacle.moving) || obstacle.minX !== undefined || obstacle.maxX !== undefined || obstacle.speed !== undefined;
        const node = document.createElement('div');
        node.className = 'dream-obstacle dream-dynamic';
        node.dataset.obstacle = String(obstacleIndex + 1);
        node.style.left = `${obstacle.left}px`;
        node.style.top = `${obstacle.top}px`;
        node.style.width = `${obstacle.width}px`;
        node.style.height = `${obstacle.height}px`;
        dreamWorld.appendChild(node);

        dreamState.obstacles.push({
          element: node,
          x: obstacle.left,
          y: obstacle.top,
          width: obstacle.width,
          height: obstacle.height,
          moving: isMoving,
          minX: obstacle.minX ?? obstacle.left - 30,
          maxX: obstacle.maxX ?? obstacle.left + 30,
          direction: 1,
          speed: obstacle.speed ?? 0.8,
        });
      });

      level.fragments.forEach((fragment) => {
        const node = document.createElement('div');
        node.className = 'dream-fragment dream-dynamic';
        node.dataset.fragment = fragment.id;
        node.style.left = `${fragment.left}px`;
        node.style.top = `${fragment.top}px`;
        node.setAttribute('aria-label', `${fragment.id} fragment`);
        dreamWorld.appendChild(node);
        dreamState.fragments.push(node);
      });

      dreamPortal = document.createElement('div');
      dreamPortal.className = 'dream-portal dream-dynamic';
      dreamPortal.id = 'dreamPortal';
      dreamPortal.setAttribute('aria-label', 'Portal to complete the dream game');
      dreamPortal.style.left = `${level.portal.left}px`;
      dreamPortal.style.top = `${level.portal.top}px`;
      dreamWorld.appendChild(dreamPortal);

      dreamState.lastFrame = 0;
      updateFragmentCounter();
      setPortalState();
      resetPlayerPosition();
    }

    function showTransition(label) {
      if (!dreamTransitionOverlay) {
        return;
      }

      dreamTransitionOverlay.textContent = label;
      dreamTransitionOverlay.hidden = false;

      if (dreamState.transitionTimer) {
        window.clearTimeout(dreamState.transitionTimer);
      }

      dreamState.transitionTimer = window.setTimeout(() => {
        dreamTransitionOverlay.hidden = true;
      }, 850);
    }

    function openLevelSelect() {
      dreamIntroScreen.hidden = true;
      dreamLevelSelect.hidden = false;
      dreamCompletionScreen.hidden = true;
      dreamState.playing = false;
      renderLevelButtons();
    }

    function afterLevelCompletion() {
      const isFinalLevel = dreamState.currentLevelIndex === DREAM_LEVELS.length - 1;
      const hasPreviousCompleted = progress.completed.includes(dreamState.currentLevelIndex);

      if (!hasPreviousCompleted) {
        progress.completed.push(dreamState.currentLevelIndex);
      }

      if (!isFinalLevel) {
        const nextIndex = dreamState.currentLevelIndex + 1;
        const nextUnlocked = Math.max(progress.unlocked, nextIndex + 1);
        progress.unlocked = Math.max(progress.unlocked, nextUnlocked);
        dreamState.pendingAction = 'next';
        dreamCompletionMessage.textContent = 'Level clear! The dream grows brighter.';
        dreamRestartButton.textContent = 'Next level';
      } else {
        progress.unlocked = Math.max(progress.unlocked, DREAM_LEVELS.length);
        dreamState.pendingAction = 'final';
        dreamCompletionMessage.textContent = 'Every world begins with an idea. Mine began when I was seven. And this is only the beginning.';
        dreamRestartButton.textContent = 'Back to levels';
      }

      persistProgress();
      renderLevelButtons();
      dreamCompletionScreen.hidden = false;
    }

    function startLevel(index) {
      if (index < 0 || index >= DREAM_LEVELS.length) {
        return;
      }

      const status = getLevelStatus(index);
      if (status === 'locked') {
        return;
      }

      dreamState.playing = true;
      dreamState.won = false;
      dreamState.pendingAction = 'restart';
      dreamLevelSelect.hidden = true;
      dreamCompletionScreen.hidden = true;
      dreamIntroScreen.hidden = true;

      buildLevel(index);
      dreamState.keys.left = false;
      dreamState.keys.right = false;
      dreamState.keys.jump = false;
      dreamState.lastFrame = 0;
      render();
      updateFragmentCounter();
    }

    function checkPortal() {
      if (!dreamPortal || dreamState.collected.size < dreamState.currentLevel.fragments.length) {
        return;
      }

      const portalRect = {
        x: Number.parseFloat(dreamPortal.style.left || '0'),
        y: Number.parseFloat(dreamPortal.style.top || '0'),
        width: 32,
        height: 64,
      };

      if (rectsIntersect({ x: player.x, y: player.y, width: player.width, height: player.height }, portalRect)) {
        dreamState.playing = false;
        dreamState.won = true;
        afterLevelCompletion();
      }
    }

    function checkObstacleCollision() {
      dreamState.obstacles.forEach((obstacle) => {
        const obstacleRect = {
          x: obstacle.x,
          y: obstacle.y,
          width: obstacle.width,
          height: obstacle.height,
        };

        if (rectsIntersect({ x: player.x, y: player.y, width: player.width, height: player.height }, obstacleRect)) {
          resetPlayerPosition();
          dreamState.keys.jump = false;
        }
      });
    }

    function updateObstacles(delta) {
      dreamState.obstacles.forEach((obstacle) => {
        if (!obstacle.moving) {
          return;
        }

        obstacle.x += obstacle.direction * obstacle.speed * delta;

        if (obstacle.x <= obstacle.minX) {
          obstacle.x = obstacle.minX;
          obstacle.direction = 1;
        }

        if (obstacle.x >= obstacle.maxX) {
          obstacle.x = obstacle.maxX;
          obstacle.direction = -1;
        }

        obstacle.element.style.left = `${obstacle.x}px`;
      });
    }

    function collectFragments() {
      dreamState.fragments.forEach((fragment) => {
        if (fragment.classList.contains('is-collected')) {
          return;
        }

        const fragmentRect = {
          x: Number.parseFloat(fragment.style.left || '0'),
          y: Number.parseFloat(fragment.style.top || '0'),
          width: 18,
          height: 18,
        };

        if (rectsIntersect({ x: player.x, y: player.y, width: player.width, height: player.height }, fragmentRect)) {
          fragment.classList.add('is-collected');
          dreamState.collected.add(fragment.dataset.fragment || 'fragment');
          updateFragmentCounter();
          setPortalState();
        }
      });
    }

    function applyMovement(delta) {
      if (dreamState.keys.left && !dreamState.keys.right) {
        player.vx = -player.speed;
      } else if (dreamState.keys.right && !dreamState.keys.left) {
        player.vx = player.speed;
      } else {
        player.vx *= 0.72;
      }

      if (dreamState.keys.jump && player.onGround) {
        player.vy = -player.jumpStrength;
        player.onGround = false;
        dreamState.keys.jump = false;
      }

      player.vy += 0.7 * delta;

      const previousX = player.x;
      player.x += player.vx * delta;

      dreamState.platforms.forEach((platform) => {
        const platformRect = {
          x: Number.parseFloat(platform.style.left || '0'),
          y: Number.parseFloat(platform.style.top || '0'),
          width: Number.parseFloat(platform.style.width || '0'),
          height: Number.parseFloat(platform.style.height || '0'),
        };

        if (rectsIntersect({ x: player.x, y: player.y, width: player.width, height: player.height }, platformRect)) {
          if (previousX + player.width <= platformRect.x + 6) {
            player.x = platformRect.x - player.width;
          } else if (previousX >= platformRect.x + platformRect.width - 6) {
            player.x = platformRect.x + platformRect.width;
          }
        }
      });

      const previousY = player.y;
      player.y += player.vy * delta;
      player.onGround = false;

      dreamState.platforms.forEach((platform) => {
        const platformRect = {
          x: Number.parseFloat(platform.style.left || '0'),
          y: Number.parseFloat(platform.style.top || '0'),
          width: Number.parseFloat(platform.style.width || '0'),
          height: Number.parseFloat(platform.style.height || '0'),
        };

        if (rectsIntersect({ x: player.x, y: player.y, width: player.width, height: player.height }, platformRect)) {
          if (previousY + player.height <= platformRect.y + 10 && player.vy >= 0) {
            player.y = platformRect.y - player.height;
            player.vy = 0;
            player.onGround = true;
          } else if (previousY >= platformRect.y + platformRect.height - 10 && player.vy < 0) {
            player.y = platformRect.y + platformRect.height;
            player.vy = 0;
          }
        }
      });

      if (player.y + player.height >= world.height) {
        player.y = world.height - player.height;
        player.vy = 0;
        player.onGround = true;
      }

      if (player.x < 0) {
        player.x = 0;
      }

      if (player.x + player.width > world.width) {
        player.x = world.width - player.width;
      }

      dreamPlayer.style.left = `${player.x}px`;
      dreamPlayer.style.top = `${player.y}px`;
    }

    function render() {
      dreamPlayer.style.left = `${player.x}px`;
      dreamPlayer.style.top = `${player.y}px`;
    }

    function tick(timestamp) {
      if (!dreamState.lastFrame) {
        dreamState.lastFrame = timestamp;
      }

      const delta = Math.min((timestamp - dreamState.lastFrame) / 16.67, 1.6);
      dreamState.lastFrame = timestamp;

      if (dreamState.playing) {
        applyMovement(delta);
        updateObstacles(delta);
        checkObstacleCollision();
        collectFragments();
        setPortalState();
        checkPortal();
      }

      render();
      window.requestAnimationFrame(tick);
    }

    if (dreamPlayButton) {
      dreamPlayButton.onclick = () => {
        dreamIntroScreen.hidden = true;
        dreamLevelSelect.hidden = false;
        renderLevelButtons();
      };
    }

    if (dreamRestartButton) {
      dreamRestartButton.onclick = () => {
        if (dreamState.pendingAction === 'next') {
          dreamCompletionScreen.hidden = true;
          showTransition('Level clear!');
          window.setTimeout(() => {
            startLevel(dreamState.currentLevelIndex + 1);
          }, 700);
          return;
        }

        if (dreamState.pendingAction === 'final') {
          dreamCompletionScreen.hidden = true;
          openLevelSelect();
          return;
        }

        startLevel(dreamState.currentLevelIndex);
      };
    }

    dreamControlButtons.forEach((button) => {
      const action = button.dataset.control;

      const press = (event) => {
        event.preventDefault();
        if (action === 'left') {
          dreamState.keys.left = true;
        }
        if (action === 'right') {
          dreamState.keys.right = true;
        }
        if (action === 'jump') {
          dreamState.keys.jump = true;
        }
      };

      const release = (event) => {
        event.preventDefault();
        if (action === 'left') {
          dreamState.keys.left = false;
        }
        if (action === 'right') {
          dreamState.keys.right = false;
        }
        if (action === 'jump') {
          dreamState.keys.jump = false;
        }
      };

      button.addEventListener('pointerdown', press);
      button.addEventListener('pointerup', release);
      button.addEventListener('pointerleave', release);
    });

    window.addEventListener('keydown', (event) => {
      const key = event.key.toLowerCase();

      if (event.key === 'ArrowLeft' || key === 'a') {
        dreamState.keys.left = true;
      }
      if (event.key === 'ArrowRight' || key === 'd') {
        dreamState.keys.right = true;
      }
      if (event.key === 'ArrowUp' || event.key === ' ' || key === 'w') {
        event.preventDefault();
        if (!event.repeat) {
          dreamState.keys.jump = true;
        }
      }
    });

    window.addEventListener('keyup', (event) => {
      const key = event.key.toLowerCase();

      if (event.key === 'ArrowLeft' || key === 'a') {
        dreamState.keys.left = false;
      }
      if (event.key === 'ArrowRight' || key === 'd') {
        dreamState.keys.right = false;
      }
      if (event.key === 'ArrowUp' || event.key === ' ' || key === 'w') {
        dreamState.keys.jump = false;
      }
    });

    renderLevelButtons();
    render();
    updateFragmentCounter();
    dreamIntroScreen.hidden = false;
    dreamLevelSelect.hidden = true;
    dreamCompletionScreen.hidden = true;
    window.requestAnimationFrame(tick);
  }

  if (celestialCard) {
    celestialCard.addEventListener('click', triggerCelestialMessage);
    celestialCard.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        triggerCelestialMessage();
      }
    });
  }

  if (exploreButton && mapSection) {
    exploreButton.addEventListener('click', (event) => {
      event.preventDefault();
      mapSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  }

  const futureMilestones = [
    {
      title: '01 — Build My Foundation',
      description: 'Strengthen my Computer Science knowledge, improve my programming skills, and learn how to turn ideas into working projects.',
      step: 'Keep learning and experimenting with new technologies.',
    },
    {
      title: '02 — Create My First Game',
      description: 'Develop my own complete video game, bringing characters, stories, and environments from my imagination into a playable world.',
      step: 'Start with a small original game and develop it step by step.',
    },
    {
      title: '03 — Build My Digital Universe',
      description: 'Work toward my bigger dream: creating a unique digital world that people can explore, experience, and enjoy.',
      step: 'Keep developing my creativity, design skills, and technical knowledge.',
    },
    {
      title: '04 — Make Technology Meaningful',
      description: 'Use technology to help make online education more accessible to people in disadvantaged countries.',
      step: 'Explore ways digital platforms can make learning easier to access.',
    },
  ];

  const roadmapButtons = document.querySelectorAll('.future-roadmap-node');
  const futureRoadmapTitle = document.getElementById('futureRoadmapTitle');
  const futureRoadmapDescription = document.getElementById('futureRoadmapDescription');
  const futureRoadmapStep = document.getElementById('futureRoadmapStep');
  const futureRoadmapInstruction = document.getElementById('futureRoadmapInstruction');
  const futureRoadmapCompletion = document.getElementById('futureRoadmapCompletion');
  const roadmapExplored = new Set();

  const updateRoadmapCard = (index, showInstruction = true) => {
    const milestone = futureMilestones[index];
    if (!milestone || !futureRoadmapTitle || !futureRoadmapDescription || !futureRoadmapStep) {
      return;
    }

    futureRoadmapTitle.textContent = milestone.title;
    futureRoadmapDescription.textContent = milestone.description;
    futureRoadmapStep.textContent = milestone.step;

    if (showInstruction) {
      futureRoadmapInstruction.textContent = 'Selected destination';
    }
  };

  const setSelectedRoadmapNode = (index, showInstruction = true) => {
    roadmapButtons.forEach((button, buttonIndex) => {
      const isSelected = buttonIndex === index;
      button.classList.toggle('is-selected', isSelected);
      button.setAttribute('aria-pressed', String(isSelected));
    });

    updateRoadmapCard(index, showInstruction);
  };

  if (roadmapButtons.length) {
    const initialIndex = 0;
    futureRoadmapInstruction.textContent = 'Choose a destination to explore my future.';
    setSelectedRoadmapNode(initialIndex, false);

    roadmapButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const index = Number(button.dataset.roadmapIndex);
        if (Number.isNaN(index)) {
          return;
        }

        roadmapExplored.add(index);
        setSelectedRoadmapNode(index);

        if (roadmapExplored.size === futureMilestones.length && futureRoadmapCompletion) {
          futureRoadmapCompletion.hidden = false;
          futureRoadmapCompletion.textContent = 'Every big dream begins with a small step. My journey is just beginning...';
          futureRoadmapInstruction.textContent = 'All destinations explored';
        } else if (futureRoadmapCompletion) {
          futureRoadmapCompletion.hidden = true;
        }
      });
    });
  }
});
