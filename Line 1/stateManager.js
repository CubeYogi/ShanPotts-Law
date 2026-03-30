
const state = {
  talk_to_agent: true,
  detention: true,
};

module.exports = {
  // Getters
  getTalkToAgent: () => state.talk_to_agent,
  getDetention: () => state.detention,

  // Setters
  setTalkToAgent: (value) => {
    state.talk_to_agent = value;
  },
  setDetention: (value) => {
    state.detention = value;
  },
};