const Relative = require('../models/Relative');

exports.getRelatives = async (req, res) => {
  const relatives = await Relative.find({ employee: req.employee._id }).sort({ createdAt: -1 });
  res.json({ relatives });
};

exports.createRelative = async (req, res) => {
  const { relationType, name, age } = req.body;
  if (!relationType || !name || !age) {
    return res.status(400).json({ message: 'Relation type, name, and age are required.' });
  }

  const relative = await Relative.create({
    employee: req.employee._id,
    relationType,
    name,
    age,
    proofDocument: req.file ? `/uploads/${req.file.filename}` : undefined,
  });

  res.status(201).json({ relative });
};

exports.updateRelative = async (req, res) => {
  const relative = await Relative.findOne({ _id: req.params.id, employee: req.employee._id });
  if (!relative) {
    return res.status(404).json({ message: 'Relative not found.' });
  }

  relative.relationType = req.body.relationType || relative.relationType;
  relative.name = req.body.name || relative.name;
  relative.age = req.body.age || relative.age;
  if (req.file) {
    relative.proofDocument = `/uploads/${req.file.filename}`;
  }

  await relative.save();
  res.json({ relative });
};
