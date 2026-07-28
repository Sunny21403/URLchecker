export function validateAssistantRequest(req, res, next) {
    const { question, scanResult, interaction } = req.body ?? {}
  
    if (typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({
        message: 'A question is required.',
      })
    }
  
    if (question.trim().length > 1000) {
      return res.status(400).json({
        message: 'The question must be 1,000 characters or fewer.',
      })
    }
  
    if (
      !scanResult ||
      typeof scanResult !== 'object' ||
      Array.isArray(scanResult)
    ) {
      return res.status(400).json({
        message: 'A valid scanResult object is required.',
      })
    }
  
    if (
      interaction !== undefined &&
      (typeof interaction !== 'object' ||
        interaction === null ||
        Array.isArray(interaction))
    ) {
      return res.status(400).json({
        message: 'The interaction value must be an object.',
      })
    }
  
    req.assistantInput = {
      question: question.trim(),
      scanResult,
      interaction: interaction ?? {},
    }
  
    next()
  }