const Router = {
  handleGet(e) {
    const page = (e && e.parameter && e.parameter.page) ? String(e.parameter.page) : 'index';
    const viewMap = {
      index: 'views/Index'
    };
    const templateName = viewMap[page] || viewMap.index;

    return HtmlService.createTemplateFromFile(templateName)
      .evaluate()
      .setTitle(Config.APP_NAME)
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
};
