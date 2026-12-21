export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const issues = result.error.issues;
    // الفرونت اند بيعرض data.message فقط، فبنرجع أول خطأ كرسالة رئيسية
    return res.status(400).json({
      message: issues[0].message,
      errors: issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    });
  }
  req.body = result.data; // البيانات بعد التنظيف (trim / lowercase)
  next();
};
