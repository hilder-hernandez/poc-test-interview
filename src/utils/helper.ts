// BUG: Unused file that should have been deleted
// This adds unnecessary code to the project

export const unusedFunction = () => {
  console.log('This function is never used');
};

// BUG: Dead code
export const anotherUnusedFunction = () => {
  return 'unused';
};

// BUG: Poor naming and commented out code
export const doStuff = () => {
  // let x = 5;
  // let y = 10;
  // return x + y;
};
