export function getSerializedData<T>(elementId: string): T {
    const element = document.getElementById(elementId)
    if (element === null) {
        throw new Error(`Element with ID ${elementId} not found`)
    }
    if (element.textContent === null) {
        throw new Error(`Element with ID ${elementId} had no text content`)
    }
    return JSON.parse(element.textContent) as T;
}
