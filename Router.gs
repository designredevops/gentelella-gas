const Router = {
  handleGet(e) {
    return HtmlService.createTemplateFromFile('views/Index')
      .evaluate()
      .setTitle(Config.APP_NAME)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
  }
};
